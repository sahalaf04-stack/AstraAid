from fastapi import APIRouter, Depends, HTTPException, File, UploadFile
from pymongo.errors import PyMongoError

from database import users_col
from models.schemas import ProfileUpdate
from utils.deps import get_current_user
from utils.helpers import serialize_user
from services.photo_service import save_profile_photo, delete_photo

router = APIRouter(prefix="/api/user", tags=["User"])


@router.get("/profile")
def get_profile(user: dict = Depends(get_current_user)):
    return serialize_user(user)


@router.put("/profile")
def update_profile(data: ProfileUpdate, user: dict = Depends(get_current_user)):
    changes = data.model_dump(exclude_unset=True)

    if not changes:
        raise HTTPException(status_code=400, detail="No changes supplied")

    try:
        users_col.update_one({"_id": user["_id"]}, {"$set": changes})
        updated = users_col.find_one({"_id": user["_id"]})

    except PyMongoError:
        raise HTTPException(
            status_code=503,
            detail="Database unavailable. Please try again."
        )

    return serialize_user(updated)


@router.post("/profile/photo")
def update_profile_photo(
    profile_photo: UploadFile = File(...),
    user: dict = Depends(get_current_user)
):
    new_photo = save_profile_photo(profile_photo)
    old_photo = user.get("profile_photo")

    try:
        result = users_col.update_one(
            {"_id": user["_id"]},
            {"$set": {"profile_photo": new_photo}}
        )

        if result.matched_count == 0:
            delete_photo(new_photo)
            raise HTTPException(status_code=404, detail="User not found")

        updated = users_col.find_one({"_id": user["_id"]})

    except PyMongoError:
        delete_photo(new_photo)
        raise HTTPException(
            status_code=503,
            detail="Database unavailable. Please try again."
        )

    if old_photo and old_photo.startswith("/uploads/"):
        delete_photo(old_photo)

    return serialize_user(updated)