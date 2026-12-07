from datetime import timedelta
from math import radians, sin, cos, sqrt, atan2

from fastapi import APIRouter, Depends, HTTPException
from pymongo import DESCENDING
from pymongo.errors import PyMongoError

from database import responders_col, alerts_col
from models.schemas import (
    ResponderAvailability,
    ResponderLocation,
    AssignmentDecision,
)
from utils.deps import get_current_responder
from utils.helpers import now_utc, serialize_alert


router = APIRouter(
    prefix="/api/responders",
    tags=["Responders"]
)


def _guard(fn):
    try:
        return fn()
    except PyMongoError:
        raise HTTPException(
            status_code=503,
            detail="Database unavailable"
        )


def responder_public(r):
    return {
        "id": str(r["_id"]),
        "full_name": r.get("full_name"),
        "email": r.get("email"),
        "phone": r.get("phone"),
        "specializations": r.get("specializations", []),
        "available": r.get("available", False),
        "current_location": r.get("current_location"),
    }


@router.get("/me")
def me(responder=Depends(get_current_responder)):
    return responder_public(responder)


@router.patch("/availability")
def update_availability(
    data: ResponderAvailability,
    responder=Depends(get_current_responder)
):
    # Do not allow a responder to become available while
    # they have an active accepted assignment.
    if data.available:
        active = _guard(lambda: alerts_col.find_one({
            "responder_id": str(responder["_id"]),
            "assignment_status": "ACCEPTED",
            "status": {"$nin": ["RESOLVED", "CANCELLED"]}
        }))

        if active:
            raise HTTPException(
                status_code=409,
                detail="Complete your active assignment before becoming available."
            )

    _guard(lambda: responders_col.update_one(
        {"_id": responder["_id"]},
        {"$set": {
            "available": data.available,
            "updated_at": now_utc()
        }}
    ))

    return {
        "message": "Availability updated",
        "available": data.available
    }
@router.post("/location")
def update_current_location(
    data: ResponderLocation,
    responder=Depends(get_current_responder)
):
    if not responder.get("available", False):
        raise HTTPException(
            status_code=409,
            detail="Set your availability to Available before sharing GPS."
        )

    now = now_utc()

    location = {
        "latitude": data.latitude,
        "longitude": data.longitude,
        "updated_at": now,
    }

    _guard(lambda: responders_col.update_one(
        {"_id": responder["_id"]},
        {"$set": {
            "current_location": location,
            "updated_at": now,
        }}
    ))

    return {
        "message": "Responder GPS location updated",
        "location": location
    }


@router.get("/assignments")
def my_assignments(
    responder=Depends(get_current_responder)
):
    rows = _guard(lambda: list(
        alerts_col.find({
            "responder_id": str(responder["_id"])
        }).sort("created_at", DESCENDING).limit(100)
    ))

    return [
        {
            **serialize_alert(row),
            "assignment_status": row.get("assignment_status"),
            "assigned_at": row.get("assigned_at"),
            "responder_location": row.get("responder_location"),
        }
        for row in rows
    ]


@router.patch("/assignments/{emergency_id}/decision")
def assignment_decision(
    emergency_id: str,
    data: AssignmentDecision,
    responder=Depends(get_current_responder)
):
    from utils.helpers import parse_object_id

    oid = parse_object_id(emergency_id, "emergency id")
    responder_id = str(responder["_id"])

    alert = _guard(lambda: alerts_col.find_one({
        "_id": oid,
        "responder_id": responder_id,
        "assignment_status": "ASSIGNED"
    }))

    if not alert:
        raise HTTPException(
            status_code=404,
            detail="Pending assignment not found"
        )

    now = now_utc()

    if data.decision == "ACCEPT":
        _guard(lambda: alerts_col.update_one(
            {
                "_id": oid,
                "responder_id": responder_id,
                "assignment_status": "ASSIGNED"
            },
            {"$set": {
                "assignment_status": "ACCEPTED",
                "status": "DISPATCHED",
                "accepted_at": now,
                "updated_at": now,
            }}
        ))

        return {"message": "Assignment accepted"}

    _guard(lambda: alerts_col.update_one(
        {"_id": oid, "responder_id": responder_id},
        {"$set": {
            "responder_id": None,
            "responder_name": None,
            "assignment_status": "REJECTED",
            "rejected_at": now,
            "updated_at": now,
        }}
    ))

    _guard(lambda: responders_col.update_one(
        {"_id": responder["_id"]},
        {"$set": {"available": True}}
    ))

    return {"message": "Assignment rejected"}


@router.post("/assignments/{emergency_id}/location")
def update_location(
    emergency_id: str,
    data: ResponderLocation,
    responder=Depends(get_current_responder)
):
    from utils.helpers import parse_object_id

    oid = parse_object_id(emergency_id, "emergency id")
    responder_id = str(responder["_id"])

    alert = _guard(lambda: alerts_col.find_one({
        "_id": oid,
        "responder_id": responder_id,
        "assignment_status": "ACCEPTED",
        "status": {"$nin": ["RESOLVED", "CANCELLED"]}
    }))

    if not alert:
        raise HTTPException(
            status_code=403,
            detail="No active accepted assignment for this emergency"
        )

    now = now_utc()

    location = {
        "latitude": data.latitude,
        "longitude": data.longitude,
        "updated_at": now,
    }

    _guard(lambda: alerts_col.update_one(
        {"_id": oid, "responder_id": responder_id},
        {"$set": {
            "responder_location": location,
            "responder_location_updated_at": now,
            "updated_at": now,
        }}
    ))

    _guard(lambda: responders_col.update_one(
        {"_id": responder["_id"]},
        {"$set": {
            "current_location": location
        }}
    ))

    return {
        "message": "Location updated",
        "location": location
    }