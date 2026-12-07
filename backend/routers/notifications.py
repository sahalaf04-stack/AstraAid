from fastapi import APIRouter, Depends, HTTPException
from pymongo import DESCENDING
from pymongo.errors import PyMongoError

from database import notifications_col
from utils.deps import get_current_user
from utils.helpers import parse_object_id, serialize_notification

router = APIRouter(prefix="/api/notifications", tags=["Notifications"])


@router.get("/my")
def my_notifications(user: dict = Depends(get_current_user)):
    """Notifications for the logged-in user only (for example an admin's "Ping Me")."""
    uid = str(user["_id"])
    try:
        items = [serialize_notification(n) for n in notifications_col.find({"user_id": uid}).sort("created_at", DESCENDING).limit(20)]
        unread = notifications_col.count_documents({"user_id": uid, "read": False})
    except PyMongoError:
        raise HTTPException(status_code=503, detail="Database unavailable. Please try again.")
    return {"unread_count": unread, "items": items}


@router.post("/read-all")
def read_all(user: dict = Depends(get_current_user)):
    res = notifications_col.update_many({"user_id": str(user["_id"]), "read": False}, {"$set": {"read": True}})
    return {"marked": res.modified_count}


@router.post("/{notification_id}/read")
def mark_read(notification_id: str, user: dict = Depends(get_current_user)):
    oid = parse_object_id(notification_id, "notification id")
    res = notifications_col.update_one({"_id": oid, "user_id": str(user["_id"])}, {"$set": {"read": True}})
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Notification not found")
    return {"ok": True}
