import os
import uuid
from datetime import timedelta, timezone

from fastapi import (
    APIRouter,
    BackgroundTasks,
    Depends,
    File,
    HTTPException,
    UploadFile,
)
from pymongo import DESCENDING
from pymongo.errors import PyMongoError

from config import (
    CATEGORIES,
    MAX_VOICE_UPLOAD_BYTES,
    VOICE_UPLOAD_DIR,
)
from database import alerts_col
from models.schemas import SOSRequest
from services.geocode import attach_address
from utils.deps import get_current_user
from utils.helpers import (
    now_utc,
    parse_object_id,
    serialize_alert,
)

router = APIRouter(
    prefix="/api/emergencies",
    tags=["Emergencies"],
)


# Supported audio formats.
ALLOWED_AUDIO_TYPES = {
    "audio/webm": ".webm",
    "audio/ogg": ".ogg",
    "audio/mp4": ".mp4",
    "audio/mpeg": ".mp3",
    "audio/wav": ".wav",
    "audio/x-wav": ".wav",
}


@router.post("/sos/{category}", status_code=201)
def raise_sos(
    category: str,
    data: SOSRequest,
    background_tasks: BackgroundTasks,
    user: dict = Depends(get_current_user),
):
    """The user's identity comes from the verified token."""

    category = category.upper()

    if category not in CATEGORIES:
        raise HTTPException(
            status_code=404,
            detail="Unknown category. Use medical, fire, accident or police.",
        )

    user_id = str(user["_id"])

    # Prevent duplicate alerts.
    if data.client_id:
        try:
            existing = alerts_col.find_one({
                "user_id": user_id,
                "client_id": data.client_id,
            })
        except PyMongoError:
            raise HTTPException(
                status_code=503,
                detail="Database unavailable. Please try again.",
            )

        if existing:
            return {
                "message": "Alert was already recorded.",
                "emergency": serialize_alert(existing),
            }

    now = now_utc()

    if not data.client_id:
        try:
            recent = alerts_col.find_one({
                "user_id": user_id,
                "category": category,
                "created_at": {
                    "$gte": now - timedelta(seconds=30)
                },
            })
        except PyMongoError:
            raise HTTPException(
                status_code=503,
                detail="Database unavailable. Please try again.",
            )

        if recent:
            return {
                "message": "Alert was already recorded.",
                "emergency": serialize_alert(recent),
            }

    # Validate client timestamp.
    client_time = data.client_time

    if client_time is not None:
        if client_time.tzinfo is None:
            client_time = client_time.replace(
                tzinfo=timezone.utc
            )

        if (
            client_time > now + timedelta(minutes=5)
            or client_time < now - timedelta(days=7)
        ):
            client_time = None

    description = (data.description or "").strip() or None

    # Create emergency document.
    doc = {
        "user_id": user_id,
        "client_id": data.client_id,
        "client_time": client_time,
        "full_name": user["full_name"],
        "email": user["email"],
        "phone": user["phone"],
        "profile_photo": user.get("profile_photo"),
        "emergency_contact": user.get("emergency_contact"),
        "blood_group": user.get("blood_group"),
        "address": user.get("address"),
        "category": category,
        "description": description,
        "latitude": data.latitude,
        "longitude": data.longitude,
        "status": "NEW",
        "admin_seen": False,
        "created_at": now,
        "updated_at": now,
        "status_history": [],
    }

    try:
        result = alerts_col.insert_one(doc)

    except PyMongoError:
        raise HTTPException(
            status_code=503,
            detail="Could not save the alert. Please try again or call 112.",
        )

    doc["_id"] = result.inserted_id

    # Get readable address in the background.
    if data.latitude is not None:
        background_tasks.add_task(
            attach_address,
            result.inserted_id,
            data.latitude,
            data.longitude,
        )

    return {
        "message": f"{category.title()} alert recorded and visible to administrators.",
        "emergency": serialize_alert(doc),
    }


@router.get("/my")
def my_emergencies(
    user: dict = Depends(get_current_user),
):
    """Return emergencies belonging to the logged-in user."""

    try:
        cursor = (
            alerts_col.find({
                "user_id": str(user["_id"])
            })
            .sort("created_at", DESCENDING)
            .limit(200)
        )

        return [serialize_alert(a) for a in cursor]

    except PyMongoError:
        raise HTTPException(
            status_code=503,
            detail="Database unavailable. Please try again.",
        )


@router.post("/{emergency_id}/voice-recording")
async def upload_voice_recording(
    emergency_id: str,
    file: UploadFile = File(...),
    user: dict = Depends(get_current_user),
):
    """
    Upload a voice recording for an emergency.

    Only the user who created the emergency can upload its recording.
    Recordings are stored privately, not in the public uploads folder.
    """

    # Validate emergency ID.
    object_id = parse_object_id(
        emergency_id,
        "emergency ID",
    )

    # Find emergency.
    try:
        emergency = alerts_col.find_one({
            "_id": object_id
        })

    except PyMongoError:
        raise HTTPException(
            status_code=503,
            detail="Database unavailable.",
        )

    if not emergency:
        raise HTTPException(
            status_code=404,
            detail="Emergency alert not found.",
        )

    # Check ownership.
    if emergency.get("user_id") != str(user["_id"]):
        raise HTTPException(
            status_code=403,
            detail="You cannot upload a recording for this emergency.",
        )

    # Validate audio MIME type.
    content_type = (
        file.content_type or ""
    ).split(";")[0].strip().lower()

    if content_type not in ALLOWED_AUDIO_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Unsupported audio format.",
        )

    extension = ALLOWED_AUDIO_TYPES[content_type]

    # Create private storage directory.
    os.makedirs(
        VOICE_UPLOAD_DIR,
        exist_ok=True,
    )

    # Generate a random filename.
    filename = f"{uuid.uuid4().hex}{extension}"

    file_path = os.path.abspath(
        os.path.join(VOICE_UPLOAD_DIR, filename)
    )

    total_size = 0

    try:
        # Save in chunks and enforce the upload limit.
        with open(file_path, "wb") as output:
            while True:
                chunk = await file.read(1024 * 1024)

                if not chunk:
                    break

                total_size += len(chunk)

                if total_size > MAX_VOICE_UPLOAD_BYTES:
                    raise HTTPException(
                        status_code=413,
                        detail="Voice recording exceeds the 5 MB limit.",
                    )

                output.write(chunk)

        if total_size == 0:
            raise HTTPException(
                status_code=400,
                detail="The uploaded recording is empty.",
            )

        # Save recording information in MongoDB.
        now = now_utc()

        try:
            result = alerts_col.update_one(
                {
                    "_id": object_id,
                    "user_id": str(user["_id"]),
                },
                {
                    "$set": {
                        "voice_recording_path": file_path,
                        "voice_recording_content_type": content_type,
                        "voice_recording_size": total_size,
                        "voice_recording_uploaded_at": now,
                        "updated_at": now,
                    }
                },
            )

            if result.matched_count == 0:
                raise HTTPException(
                    status_code=404,
                    detail="Emergency alert not found.",
                )

        except PyMongoError:
            raise HTTPException(
                status_code=503,
                detail="Could not save voice recording information.",
            )

        return {
            "message": "Voice recording uploaded successfully.",
            "has_voice_recording": True,
        }

    except Exception:
        # Remove incomplete or unlinked files.
        if os.path.exists(file_path):
            try:
                os.remove(file_path)
            except OSError:
                pass

        raise

    finally:
        await file.close()