import os
from typing import Optional
from datetime import timedelta, timezone
from math import radians, sin, cos, sqrt, atan2

from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import FileResponse

from pymongo import DESCENDING, ReturnDocument
from pymongo.errors import PyMongoError

from config import CATEGORIES, STATUSES, VOICE_UPLOAD_DIR
from database import (
    alerts_col,
    notifications_col,
    users_col,
    responders_col,
)
from models.schemas import (
    RespondRequest,
    StatusUpdate,
    ResponderCreate,
    DispatchAssignment,
)
from utils.deps import get_current_admin
from utils.helpers import (
    now_utc,
    parse_object_id,
    serialize_alert,
    serialize_user,
)
from utils.security import hash_password


router = APIRouter(prefix="/api/admin", tags=["Admin"])


# =====================================================
# DATABASE HELPER
# =====================================================

def _db_guard(fn):
    try:
        return fn()
    except PyMongoError:
        raise HTTPException(
            status_code=503,
            detail="Database unavailable. Please try again.",
        )


# =====================================================
# DATETIME HELPER
# =====================================================

def normalize_utc_datetime(value):
    """
    Convert a datetime to timezone-aware UTC.

    MongoDB commonly returns naive UTC datetimes when
    timezone-aware decoding is not enabled.
    """

    if value is None:
        return None

    if value.tzinfo is None:
        return value.replace(tzinfo=timezone.utc)

    return value.astimezone(timezone.utc)


# =====================================================
# EMERGENCY MANAGEMENT
# =====================================================

@router.get("/emergencies")
def list_emergencies(
    category: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    limit: int = Query(200, ge=1, le=500),
    admin: dict = Depends(get_current_admin),
):
    query = {}

    if category:
        category = category.upper()

        if category not in CATEGORIES:
            raise HTTPException(
                status_code=400,
                detail="Invalid category filter",
            )

        query["category"] = category

    if status:
        status = status.upper()

        if status not in STATUSES:
            raise HTTPException(
                status_code=400,
                detail="Invalid status filter",
            )

        query["status"] = status

    return _db_guard(
        lambda: [
            serialize_alert(a)
            for a in alerts_col.find(query)
            .sort("created_at", DESCENDING)
            .limit(limit)
        ]
    )


@router.get("/emergencies/{emergency_id}")
def get_emergency(
    emergency_id: str,
    admin: dict = Depends(get_current_admin),
):
    oid = parse_object_id(
        emergency_id,
        "emergency id",
    )

    alert = _db_guard(
        lambda: alerts_col.find_one({"_id": oid})
    )

    if not alert:
        raise HTTPException(
            status_code=404,
            detail="Emergency not found",
        )

    return serialize_alert(alert)


# =====================================================
# ADMIN VOICE RECORDING PLAYBACK
# =====================================================

@router.get("/emergencies/{emergency_id}/voice-recording")
def get_voice_recording(
    emergency_id: str,
    admin: dict = Depends(get_current_admin),
):
    """
    Allows authenticated administrators to listen to
    or download a user's emergency voice recording.
    """

    oid = parse_object_id(
        emergency_id,
        "emergency id",
    )

    alert = _db_guard(
        lambda: alerts_col.find_one({"_id": oid})
    )

    if not alert:
        raise HTTPException(
            status_code=404,
            detail="Emergency not found",
        )

    recording_path = alert.get("voice_recording_path")

    if not recording_path:
        raise HTTPException(
            status_code=404,
            detail="No voice recording is available for this emergency.",
        )

    private_directory = os.path.realpath(VOICE_UPLOAD_DIR)
    actual_path = os.path.realpath(recording_path)

    try:
        if os.path.commonpath([
            private_directory,
            actual_path,
        ]) != private_directory:
            raise HTTPException(
                status_code=403,
                detail="Invalid recording path.",
            )

    except ValueError:
        raise HTTPException(
            status_code=403,
            detail="Invalid recording path.",
        )

    if not os.path.isfile(actual_path):
        raise HTTPException(
            status_code=404,
            detail="Voice recording file not found.",
        )

    content_type = alert.get(
        "voice_recording_content_type",
        "audio/webm",
    )

    allowed_types = {
        "audio/webm",
        "audio/ogg",
        "audio/mp4",
        "audio/mpeg",
        "audio/wav",
    }

    if content_type not in allowed_types:
        content_type = "application/octet-stream"

    return FileResponse(
        path=actual_path,
        media_type=content_type,
        filename="emergency-voice-recording",
        content_disposition_type="inline",
        headers={
            "Cache-Control": "private, no-store",
            "X-Content-Type-Options": "nosniff",
        },
    )


# =====================================================
# EMERGENCY STATUS
# =====================================================

@router.patch("/emergencies/{emergency_id}/status")
def update_status(
    emergency_id: str,
    data: StatusUpdate,
    admin: dict = Depends(get_current_admin),
):
    oid = parse_object_id(
        emergency_id,
        "emergency id",
    )

    alert = _db_guard(
        lambda: alerts_col.find_one({"_id": oid})
    )

    if not alert:
        raise HTTPException(
            status_code=404,
            detail="Emergency not found",
        )

    if alert["status"] == data.status:
        raise HTTPException(
            status_code=400,
            detail=f"Emergency is already {data.status}",
        )

    now = now_utc()

    entry = {
        "from_status": alert["status"],
        "to_status": data.status,
        "changed_at": now,
        "changed_by": admin["email"],
    }

    updated = _db_guard(
        lambda: alerts_col.find_one_and_update(
            {"_id": oid},
            {
                "$set": {
                    "status": data.status,
                    "updated_at": now,
                    "admin_seen": True,
                },
                "$push": {
                    "status_history": entry,
                },
            },
            return_document=ReturnDocument.AFTER,
        )
    )

    return serialize_alert(updated)


# =====================================================
# MARK EMERGENCIES AS SEEN
# =====================================================

@router.post("/emergencies/seen-all")
def mark_all_seen(
    admin: dict = Depends(get_current_admin),
):
    now = now_utc()

    res = _db_guard(
        lambda: alerts_col.update_many(
            {"admin_seen": False},
            {
                "$set": {
                    "admin_seen": True,
                    "seen_by": admin["email"],
                    "seen_at": now,
                }
            },
        )
    )

    return {
        "marked": res.modified_count
    }


@router.post("/emergencies/{emergency_id}/seen")
def mark_seen(
    emergency_id: str,
    admin: dict = Depends(get_current_admin),
):
    oid = parse_object_id(
        emergency_id,
        "emergency id",
    )

    updated = _db_guard(
        lambda: alerts_col.find_one_and_update(
            {"_id": oid},
            {
                "$set": {
                    "admin_seen": True,
                    "seen_by": admin["email"],
                    "seen_at": now_utc(),
                }
            },
            return_document=ReturnDocument.AFTER,
        )
    )

    if not updated:
        raise HTTPException(
            status_code=404,
            detail="Emergency not found",
        )

    return serialize_alert(updated)


# =====================================================
# ADMIN RESPONSE / CONTACT ACTIONS
# =====================================================

@router.post("/emergencies/{emergency_id}/respond")
def respond(
    emergency_id: str,
    data: RespondRequest,
    admin: dict = Depends(get_current_admin),
):
    """
    Admin contacts the user.

    CALL records that the admin phoned.
    PING sends a notification to the user's dashboard.
    """

    oid = parse_object_id(
        emergency_id,
        "emergency id",
    )

    alert = _db_guard(
        lambda: alerts_col.find_one({"_id": oid})
    )

    if not alert:
        raise HTTPException(
            status_code=404,
            detail="Emergency not found",
        )

    now = now_utc()

    fields = {
        "admin_seen": True,
        "updated_at": now,
        "last_contact_action": data.action,
        "last_contact_at": now,
    }

    push = {
        "contact_log": {
            "action": data.action,
            "at": now,
            "by": admin["email"],
        }
    }

    if not alert.get("responded_at"):
        fields["responded_at"] = now
        fields["responded_by"] = admin["email"]

    if alert["status"] == "NEW":
        fields["status"] = "ACKNOWLEDGED"

        push["status_history"] = {
            "from_status": "NEW",
            "to_status": "ACKNOWLEDGED",
            "changed_at": now,
            "changed_by": admin["email"],
        }

    updated = _db_guard(
        lambda: alerts_col.find_one_and_update(
            {"_id": oid},
            {
                "$set": fields,
                "$push": push,
            },
            return_document=ReturnDocument.AFTER,
        )
    )

    if data.action == "PING":

        titles = {
            "MEDICAL": "medical",
            "FIRE": "fire",
            "ACCIDENT": "accident",
            "POLICE": "police",
        }

        _db_guard(
            lambda: notifications_col.insert_one(
                {
                    "user_id": alert["user_id"],
                    "emergency_id": str(oid),
                    "category": alert["category"],
                    "type": "ADMIN_PING",
                    "message": (
                        f"An AstraAid administrator wants to contact "
                        f"you about your "
                        f"{titles.get(alert['category'], '')} alert. "
                        f"Please keep your phone nearby and answer calls."
                    ),
                    "read": False,
                    "created_at": now,
                }
            )
        )

    return serialize_alert(updated)


# =====================================================
# EMERGENCY STATISTICS
# =====================================================

@router.get("/emergency-statistics")
def statistics(
    admin: dict = Depends(get_current_admin),
):

    def build():

        by_category = {
            c: 0 for c in CATEGORIES
        }

        by_status = {
            s: 0 for s in STATUSES
        }

        for row in alerts_col.aggregate([
            {
                "$group": {
                    "_id": "$category",
                    "n": {"$sum": 1},
                }
            }
        ]):
            if row["_id"] in by_category:
                by_category[row["_id"]] = row["n"]

        for row in alerts_col.aggregate([
            {
                "$group": {
                    "_id": "$status",
                    "n": {"$sum": 1},
                }
            }
        ]):
            if row["_id"] in by_status:
                by_status[row["_id"]] = row["n"]

        recent = [
            serialize_alert(a)
            for a in alerts_col.find()
            .sort("created_at", DESCENDING)
            .limit(5)
        ]

        return {
            "total_users": users_col.count_documents({}),
            "total_emergencies": alerts_col.count_documents({}),
            "unread_count": alerts_col.count_documents({
                "admin_seen": False
            }),
            "by_category": by_category,
            "by_status": by_status,
            "recent": recent,
        }

    return _db_guard(build)


# =====================================================
# USER MANAGEMENT
# =====================================================

@router.get("/users")
def list_users(
    admin: dict = Depends(get_current_admin),
):

    def build():

        counts = {
            r["_id"]: r["n"]
            for r in alerts_col.aggregate([
                {
                    "$group": {
                        "_id": "$user_id",
                        "n": {"$sum": 1},
                    }
                }
            ])
        }

        out = []

        for u in users_col.find().sort(
            "created_at",
            DESCENDING,
        ).limit(500):

            item = serialize_user(u)

            item["emergency_count"] = counts.get(
                str(u["_id"]),
                0,
            )

            out.append(item)

        return out

    return _db_guard(build)


@router.get("/users/{user_id}")
def get_user(
    user_id: str,
    admin: dict = Depends(get_current_admin),
):
    oid = parse_object_id(
        user_id,
        "user id",
    )

    def build():

        user = users_col.find_one({
            "_id": oid
        })

        if not user:
            return None

        item = serialize_user(user)

        item["emergencies"] = [
            serialize_alert(a)
            for a in alerts_col.find({
                "user_id": user_id
            }).sort("created_at", DESCENDING)
        ]

        return item

    result = _db_guard(build)

    if result is None:
        raise HTTPException(
            status_code=404,
            detail="User not found",
        )

    return result


# =====================================================
# SMART DISPATCH - DISTANCE CALCULATION
# =====================================================

def calculate_distance(lat1, lon1, lat2, lon2):

    earth_radius = 6371.0

    dlat = radians(lat2 - lat1)
    dlon = radians(lon2 - lon1)

    a = (
        sin(dlat / 2) ** 2
        + cos(radians(lat1))
        * cos(radians(lat2))
        * sin(dlon / 2) ** 2
    )

    return earth_radius * 2 * atan2(
        sqrt(a),
        sqrt(1 - a)
    )


# =====================================================
# CREATE RESPONDER
# =====================================================

@router.post("/responders")
def create_responder(
    data: ResponderCreate,
    admin: dict = Depends(get_current_admin),
):

    email = str(data.email).lower()

    if _db_guard(lambda: responders_col.find_one({
        "email": email
    })):

        raise HTTPException(
            status_code=409,
            detail="A responder with this email already exists"
        )

    now = now_utc()

    document = {
        "full_name": data.full_name.strip(),
        "email": email,
        "phone": data.phone,
        "hashed_password": hash_password(data.password),
        "specializations": data.specializations,
        "available": data.available,
        "active": True,
        "current_location": None,
        "created_at": now,
        "updated_at": now,
        "created_by": admin["email"],
    }

    try:
        result = responders_col.insert_one(document)

    except PyMongoError:
        raise HTTPException(
            status_code=503,
            detail="Unable to create responder"
        )

    return {
        "id": str(result.inserted_id),
        "full_name": document["full_name"],
        "email": email,
        "phone": document["phone"],
        "specializations": document["specializations"],
        "available": document["available"],
    }


# =====================================================
# LIST RESPONDERS
# =====================================================

@router.get("/responders")
def list_responders(
    admin: dict = Depends(get_current_admin),
):

    rows = _db_guard(lambda: list(
        responders_col.find().sort(
            "created_at",
            DESCENDING
        )
    ))

    return [
        {
            "id": str(r["_id"]),
            "full_name": r.get("full_name"),
            "email": r.get("email"),
            "phone": r.get("phone"),
            "specializations": r.get("specializations", []),
            "available": r.get("available", False),
            "active": r.get("active", True),
            "current_location": r.get("current_location"),
        }
        for r in rows
    ]


# =====================================================
# SMART DISPATCH - RECOMMEND RESPONDERS
# =====================================================

@router.get("/dispatch/recommendations/{emergency_id}")
def recommend_responders(
    emergency_id: str,
    admin: dict = Depends(get_current_admin),
):

    oid = parse_object_id(
        emergency_id,
        "emergency id"
    )

    alert = _db_guard(lambda: alerts_col.find_one({
        "_id": oid
    }))

    if not alert:
        raise HTTPException(
            status_code=404,
            detail="Emergency not found"
        )

    if (
        alert.get("latitude") is None
        or alert.get("longitude") is None
    ):
        raise HTTPException(
            status_code=400,
            detail="Emergency has no GPS coordinates"
        )

    if alert.get("status") in ("RESOLVED", "CANCELLED"):
        raise HTTPException(
            status_code=409,
            detail="This emergency is no longer active"
        )

    if alert.get("responder_id"):
        raise HTTPException(
            status_code=409,
            detail="A responder is already assigned"
        )

    # Fetch available qualified responders.
    # We normalize timestamps in Python because MongoDB
    # may return naive UTC datetime values.

    responders = _db_guard(lambda: list(
        responders_col.find({
            "available": True,
            "active": {"$ne": False},
            "specializations": alert["category"],
        })
    ))

    now = now_utc()
    freshness_limit = now - timedelta(minutes=15)

    recommendations = []

    for responder in responders:

        location = responder.get("current_location") or {}

        lat = location.get("latitude")
        lon = location.get("longitude")

        updated_at = normalize_utc_datetime(
            location.get("updated_at")
        )

        # Skip responders without valid GPS information.
        if lat is None or lon is None:
            continue

        # Skip responders with missing or outdated GPS.
        if (
            updated_at is None
            or updated_at < freshness_limit
        ):
            continue

        distance = calculate_distance(
            alert["latitude"],
            alert["longitude"],
            lat,
            lon
        )

        recommendations.append({
            "id": str(responder["_id"]),
            "full_name": responder["full_name"],
            "phone": responder["phone"],
            "specializations": responder["specializations"],
            "distance_km": round(distance, 2),
            "location_updated_at": location.get("updated_at"),
        })

    recommendations.sort(
        key=lambda item: item["distance_km"]
    )

    return {
        "emergency_id": emergency_id,
        "category": alert["category"],
        "recommendations": recommendations,
        "total_suitable_responders": len(recommendations),
        "location_freshness_minutes": 15,
    }


# =====================================================
# SMART DISPATCH - ASSIGN RESPONDER
# =====================================================

@router.post("/dispatch/assign/{emergency_id}")
def assign_responder(
    emergency_id: str,
    data: DispatchAssignment,
    admin: dict = Depends(get_current_admin),
):

    oid = parse_object_id(
        emergency_id,
        "emergency id"
    )

    responder_oid = parse_object_id(
        data.responder_id,
        "responder id"
    )

    # Find emergency.
    alert = _db_guard(lambda: alerts_col.find_one({
        "_id": oid
    }))

    if not alert:
        raise HTTPException(
            status_code=404,
            detail="Emergency not found"
        )

    # Prevent assignment to closed emergencies.
    if alert.get("status") in ("RESOLVED", "CANCELLED"):
        raise HTTPException(
            status_code=409,
            detail="Cannot assign a responder to a closed emergency"
        )

    # Prevent duplicate assignment.
    if alert.get("responder_id"):
        raise HTTPException(
            status_code=409,
            detail="This emergency already has an assigned responder"
        )

    # Find available and qualified responder.
    responder = _db_guard(lambda: responders_col.find_one({
        "_id": responder_oid,
        "available": True,
        "active": {"$ne": False},
        "specializations": alert["category"],
    }))

    if not responder:
        raise HTTPException(
            status_code=409,
            detail="Responder is unavailable or not qualified for this emergency"
        )

    # Read responder GPS information.
    location = responder.get("current_location") or {}

    updated_at = normalize_utc_datetime(
        location.get("updated_at")
    )

    now = now_utc()

    freshness_limit = now - timedelta(minutes=15)

    # Validate GPS freshness.
    if (
        updated_at is None
        or updated_at < freshness_limit
    ):
        raise HTTPException(
            status_code=409,
            detail=(
                "Responder location is outdated. "
                "Ask them to update their GPS location."
            )
        )

    # Assign responder to the emergency.
    result = _db_guard(lambda: alerts_col.update_one(
        {
            "_id": oid,
            "responder_id": None,
            "status": {
                "$nin": ["RESOLVED", "CANCELLED"]
            }
        },
        {
            "$set": {
                "responder_id": str(responder["_id"]),
                "responder_name": responder["full_name"],
                "assignment_status": "ASSIGNED",
                "assigned_at": now,
                "assigned_by": admin["email"],
                "updated_at": now,
            }
        }
    ))

    if result.modified_count != 1:
        raise HTTPException(
            status_code=409,
            detail="Emergency assignment changed. Refresh and try again."
        )

    # Mark responder unavailable after assignment.
    _db_guard(lambda: responders_col.update_one(
        {
            "_id": responder_oid,
            "available": True
        },
        {
            "$set": {
                "available": False,
                "updated_at": now
            }
        }
    ))

    return {
        "message": "Responder assigned successfully",
        "emergency_id": emergency_id,
        "responder_id": str(responder["_id"]),
        "responder_name": responder["full_name"],
        "assignment_status": "ASSIGNED"
    }


# =====================================================
# EMERGENCY AND RESPONDER TRACKING
# =====================================================

@router.get("/emergencies/{emergency_id}/tracking")
def track_emergency(
    emergency_id: str,
    admin: dict = Depends(get_current_admin),
):

    oid = parse_object_id(
        emergency_id,
        "emergency id"
    )

    alert = _db_guard(lambda: alerts_col.find_one({
        "_id": oid
    }))

    if not alert:
        raise HTTPException(
            status_code=404,
            detail="Emergency not found"
        )

    return {
        "emergency_id": emergency_id,

        "emergency_location": {
            "latitude": alert.get("latitude"),
            "longitude": alert.get("longitude"),
        },

        "responder": {
            "id": alert.get("responder_id"),
            "name": alert.get("responder_name"),
            "location": alert.get("responder_location"),
            "assignment_status": alert.get("assignment_status"),
        } if alert.get("responder_id") else None,

        "last_updated": alert.get(
            "responder_location_updated_at"
        ),
    }