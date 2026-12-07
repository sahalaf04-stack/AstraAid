from typing import Optional

import httpx
from datetime import datetime, timedelta, timezone

from email_validator import EmailNotValidError, validate_email

from fastapi import (
    APIRouter,
    Depends,
    File,
    Form,
    HTTPException,
    UploadFile,
)

from pymongo.errors import DuplicateKeyError, PyMongoError

from config import TURNSTILE_SECRET_KEY

from database import admins_col, users_col, responders_col

from models.schemas import (
    LoginRequest,
    check_blood_group,
    check_password,
    clean_phone
)

from services.photo_service import (
    delete_photo,
    save_profile_photo
)

from utils.deps import get_current_user

from utils.helpers import (
    now_utc,
    serialize_user
)

from utils.security import (
    create_access_token,
    hash_password,
    verify_password
)


router = APIRouter(
    prefix="/api",
    tags=["Authentication"]
)


# --------------------------------------------------
# COMMON HELPERS
# --------------------------------------------------

def _bad(detail: str):
    raise HTTPException(
        status_code=422,
        detail=detail
    )



# --------------------------------------------------

def verify_turnstile(token: str):
    if not token:
        raise HTTPException(
            status_code=403,
            detail="Please complete the CAPTCHA verification."
        )

    try:
        response = httpx.post(
            "https://challenges.cloudflare.com/turnstile/v0/siteverify",
            data={
                "secret": TURNSTILE_SECRET_KEY,
                "response": token
            },
            timeout=10.0
        )
        response.raise_for_status()
        result = response.json()

    except (httpx.HTTPError, ValueError):
        raise HTTPException(
            status_code=503,
            detail="CAPTCHA verification service is unavailable. Please try again."
        )

    if not result.get("success"):
        raise HTTPException(
            status_code=403,
            detail="CAPTCHA verification failed. Please try again."
        )


# USER REGISTRATION
# --------------------------------------------------

@router.post("/auth/register", status_code=201)
def register(
    full_name: str = Form(...),
    email: str = Form(...),
    phone: str = Form(...),
    password: str = Form(...),
    confirm_password: str = Form(...),
    address: str = Form(...),
    emergency_contact: str = Form(...),
    blood_group: Optional[str] = Form(None),
    profile_photo: UploadFile = File(...),

    turnstile_token: str = Form(...)
):

    full_name = full_name.strip()
    address = address.strip()

    if len(full_name) < 2 or len(full_name) > 100:
        _bad("Full name must be 2-100 characters")

    if len(address) < 5 or len(address) > 300:
        _bad("Residential address must be 5-300 characters")

    try:
        email_clean = validate_email(
            email.strip(),
            check_deliverability=False
        ).normalized.lower()

    except EmailNotValidError:
        _bad("Enter a valid email address")

    try:
        phone_clean = clean_phone(phone)
        contact_clean = clean_phone(emergency_contact)

        blood = check_blood_group(blood_group)

        check_password(password)

    except ValueError as e:
        _bad(str(e))

    if password != confirm_password:
        _bad("Passwords do not match")

    verify_turnstile(turnstile_token)

    try:
        if users_col.find_one({
            "email": email_clean
        }):
            raise HTTPException(
                status_code=409,
                detail="An account with this email already exists"
            )

        photo_path = save_profile_photo(profile_photo)

        doc = {
            "full_name": full_name,
            "email": email_clean,
            "phone": phone_clean,
            "hashed_password": hash_password(password),
            "profile_photo": photo_path,
            "address": address,
            "emergency_contact": contact_clean,
            "blood_group": blood,
            "created_at": now_utc()
        }

        try:

            result = users_col.insert_one(doc)

        except DuplicateKeyError:

            delete_photo(photo_path)

            raise HTTPException(
                status_code=409,
                detail="An account with this email already exists"
            )


    except HTTPException:
        raise

    except PyMongoError:
        raise HTTPException(
            status_code=503,
            detail="Database unavailable. Please try again."
        )

    doc["_id"] = result.inserted_id

    return {
        "message": "Registration successful. You can now log in.",
        "user": serialize_user(doc)
    }


# --------------------------------------------------
# USER LOGIN
# --------------------------------------------------

@router.post("/auth/login")
def user_login(data: LoginRequest):

    try:
        user = users_col.find_one({
            "email": data.email.lower()
        })

    except PyMongoError:
        raise HTTPException(
            status_code=503,
            detail="Database unavailable. Please try again."
        )

    if not user or not verify_password(
        data.password,
        user["hashed_password"]
    ):
        raise HTTPException(
            status_code=401,
            detail="Incorrect email or password"
        )

    token = create_access_token(
        str(user["_id"]),
        "user"
    )

    return {
        "access_token": token,
        "token_type": "bearer",
        "role": "user",
        "user": serialize_user(user)
    }


# --------------------------------------------------
# CURRENT USER
# --------------------------------------------------

@router.get("/auth/me")
def me(user: dict = Depends(get_current_user)):
    return serialize_user(user)


# --------------------------------------------------
# ADMIN LOGIN
# --------------------------------------------------

@router.post("/admin/login")
def admin_login(data: LoginRequest):

    try:
        admin = admins_col.find_one({
            "email": data.email.lower()
        })

    except PyMongoError:
        raise HTTPException(
            status_code=503,
            detail="Database unavailable. Please try again."
        )

    if not admin or not verify_password(
        data.password,
        admin["hashed_password"]
    ):
        raise HTTPException(
            status_code=401,
            detail="Incorrect admin email or password"
        )

    token = create_access_token(
        str(admin["_id"]),
        "admin"
    )

    return {
        "access_token": token,
        "token_type": "bearer",
        "role": "admin",
        "admin": {
            "id": str(admin["_id"]),
            "email": admin["email"]
        }
    }
# --------------------------------------------------
# RESPONDER LOGIN
# --------------------------------------------------

@router.post("/responder/login")
def responder_login(data: LoginRequest):

    try:
        responder = responders_col.find_one({
            "email": data.email.lower()
        })

    except PyMongoError:
        raise HTTPException(
            status_code=503,
            detail="Database unavailable. Please try again."
        )

    if not responder or not verify_password(
        data.password,
        responder["hashed_password"]
    ):
        raise HTTPException(
            status_code=401,
            detail="Incorrect responder email or password"
        )

    if responder.get("active", True) is False:
        raise HTTPException(
            status_code=403,
            detail="This responder account is inactive."
        )

    token = create_access_token(
        str(responder["_id"]),
        "responder"
    )

    return {
        "access_token": token,
        "token_type": "bearer",
        "role": "responder",
        "responder": {
            "id": str(responder["_id"]),
            "full_name": responder["full_name"],
            "email": responder["email"],
            "phone": responder["phone"],
            "specializations": responder["specializations"],
            "available": responder.get("available", True)
        }
    }