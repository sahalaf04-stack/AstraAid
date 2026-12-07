from datetime import datetime, timezone

from bson import ObjectId
from bson.errors import InvalidId
from fastapi import HTTPException


def now_utc() -> datetime:
    return datetime.now(timezone.utc)


def parse_object_id(value: str, label: str = "id") -> ObjectId:
    try:
        return ObjectId(value)
    except (InvalidId, TypeError):
        raise HTTPException(
            status_code=400,
            detail=f"Invalid {label}",
        )


def iso(dt) -> str | None:
    if dt is None:
        return None

    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)

    return dt.astimezone(timezone.utc).isoformat().replace(
        "+00:00", "Z"
    )


def serialize_user(u: dict) -> dict:
    """Public representation of a user. Never includes the password hash."""

    return {
        "id": str(u["_id"]),
        "full_name": u.get("full_name"),
        "email": u.get("email"),
        "phone": u.get("phone"),
        "profile_photo": u.get("profile_photo"),
        "address": u.get("address"),
        "emergency_contact": u.get("emergency_contact"),
        "blood_group": u.get("blood_group"),
        "created_at": iso(u.get("created_at")),
    }


def serialize_alert(a: dict) -> dict:
    """Public representation of an emergency alert."""

    return {
        "id": str(a["_id"]),
        "user_id": a.get("user_id"),
        "full_name": a.get("full_name"),
        "email": a.get("email"),
        "phone": a.get("phone"),
        "profile_photo": a.get("profile_photo"),
        "emergency_contact": a.get("emergency_contact"),
        "blood_group": a.get("blood_group"),
        "address": a.get("address"),
        "category": a.get("category"),
        "description": a.get("description"),
        "latitude": a.get("latitude"),
        "longitude": a.get("longitude"),
        "status": a.get("status"),
        "created_at": iso(a.get("created_at")),
        "client_time": iso(a.get("client_time")),
        "location_address": a.get("location_address"),
        "admin_seen": a.get("admin_seen", True),

        # Voice recording availability.
        # Never expose the actual private file path.
        "has_voice_recording": bool(
            a.get("voice_recording_path")
        ),

        "responded_at": iso(a.get("responded_at")),
        "responded_by": a.get("responded_by"),
        "last_contact_action": a.get("last_contact_action"),
        "last_contact_at": iso(a.get("last_contact_at")),

        "contact_log": [
            {
                "action": c.get("action"),
                "at": iso(c.get("at")),
                "by": c.get("by"),
            }
            for c in a.get("contact_log", [])
        ],

        "updated_at": iso(a.get("updated_at")),

        "status_history": [
            {
                "from_status": h.get("from_status"),
                "to_status": h.get("to_status"),
                "changed_at": iso(h.get("changed_at")),
                "changed_by": h.get("changed_by"),
            }
            for h in a.get("status_history", [])
        ],
    }


def serialize_notification(n: dict) -> dict:
    return {
        "id": str(n["_id"]),
        "emergency_id": n.get("emergency_id"),
        "category": n.get("category"),
        "type": n.get("type"),
        "message": n.get("message"),
        "read": n.get("read", False),
        "created_at": iso(n.get("created_at")),
    }