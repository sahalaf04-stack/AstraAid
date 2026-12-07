
import jwt

from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from database import (
    admins_col,
    users_col,
    responders_col,
)

from utils.helpers import parse_object_id
from utils.security import decode_token


# =====================================================
# AUTHENTICATION SCHEME
# =====================================================

bearer_scheme = HTTPBearer(auto_error=False)


# =====================================================
# JWT TOKEN VALIDATION
# =====================================================

def _payload(
    creds: HTTPAuthorizationCredentials | None
) -> dict:

    if creds is None:
        raise HTTPException(
            status_code=401,
            detail="Not authenticated"
        )

    try:
        return decode_token(creds.credentials)

    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=401,
            detail="Session expired. Please log in again."
        )

    except jwt.InvalidTokenError:
        raise HTTPException(
            status_code=401,
            detail="Invalid token"
        )


# =====================================================
# USER AUTHENTICATION
# =====================================================

def get_current_user(
    creds: HTTPAuthorizationCredentials | None = Depends(bearer_scheme)
) -> dict:

    payload = _payload(creds)

    if payload.get("role") != "user":
        raise HTTPException(
            status_code=403,
            detail="User access required"
        )

    user = users_col.find_one({
        "_id": parse_object_id(
            payload.get("sub", ""),
            "token subject"
        )
    })

    if not user:
        raise HTTPException(
            status_code=401,
            detail="Account no longer exists"
        )

    return user


# =====================================================
# ADMIN AUTHENTICATION
# =====================================================

def get_current_admin(
    creds: HTTPAuthorizationCredentials | None = Depends(bearer_scheme)
) -> dict:

    payload = _payload(creds)

    if payload.get("role") != "admin":
        raise HTTPException(
            status_code=403,
            detail="Admin access required"
        )

    admin = admins_col.find_one({
        "_id": parse_object_id(
            payload.get("sub", ""),
            "token subject"
        )
    })

    if not admin:
        raise HTTPException(
            status_code=401,
            detail="Account no longer exists"
        )

    return admin


# =====================================================
# RESPONDER AUTHENTICATION
# =====================================================

def get_current_responder(
    creds: HTTPAuthorizationCredentials | None = Depends(bearer_scheme)
) -> dict:

    payload = _payload(creds)

    if payload.get("role") != "responder":
        raise HTTPException(
            status_code=403,
            detail="Responder access required"
        )

    responder = responders_col.find_one({
        "_id": parse_object_id(
            payload.get("sub", ""),
            "token subject"
        )
    })

    if not responder:
        raise HTTPException(
            status_code=401,
            detail="Responder account not found"
        )

    if responder.get("active", True) is False:
        raise HTTPException(
            status_code=403,
            detail="Responder account is inactive"
        )

    return responder
