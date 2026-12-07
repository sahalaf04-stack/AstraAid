from fastapi import APIRouter, Depends, HTTPException
from pymongo.errors import PyMongoError

from database import users_col
from models.schemas import ProfileUpdate
from utils.deps import get_current_user
from utils.helpers import serialize_user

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
        raise HTTPException(status_code=503, detail="Database unavailable. Please try again.")
    return serialize_user(updated)
