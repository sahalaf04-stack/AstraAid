import re
from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, EmailStr, Field, field_validator, model_validator

BLOOD_GROUPS = {"A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"}
PHONE_RE = re.compile(r"^\+?[0-9]{10,15}$")


def clean_phone(value: str) -> str:
    cleaned = re.sub(r"[\s\-()]", "", value or "")
    if not PHONE_RE.match(cleaned):
        raise ValueError("Enter a valid phone number (10-15 digits, optional +)")
    return cleaned


def check_blood_group(value: Optional[str]) -> Optional[str]:
    if not value:
        return None
    value = value.strip().upper()
    if value not in BLOOD_GROUPS:
        raise ValueError("Blood group must be one of A+, A-, B+, B-, AB+, AB-, O+, O-")
    return value


def check_password(value: str) -> str:
    if len(value) < 8 or not re.search(r"[A-Za-z]", value) or not re.search(r"\d", value):
        raise ValueError("Password must be at least 8 characters and contain a letter and a number")
    return value


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class ProfileUpdate(BaseModel):
    full_name: Optional[str] = Field(default=None, min_length=2, max_length=100)
    phone: Optional[str] = None
    address: Optional[str] = Field(default=None, min_length=5, max_length=300)
    emergency_contact: Optional[str] = None
    blood_group: Optional[str] = None

    @field_validator("phone", "emergency_contact")
    @classmethod
    def _phones(cls, v):
        return clean_phone(v) if v is not None else v

    @field_validator("blood_group")
    @classmethod
    def _blood(cls, v):
        return check_blood_group(v) if v is not None else v


class SOSRequest(BaseModel):
    description: Optional[str] = Field(default=None, max_length=500)
    latitude: Optional[float] = Field(default=None, ge=-90, le=90)
    longitude: Optional[float] = Field(default=None, ge=-180, le=180)
    # Set by the app so an alert saved offline is not recorded twice when it is retried
    client_id: Optional[str] = Field(default=None, max_length=64, pattern=r"^[A-Za-z0-9\-]+$")
    # When the user pressed the button on their device (informational only; created_at is always server time)
    client_time: Optional[datetime] = None

    @model_validator(mode="after")
    def _both_or_none(self):
        if (self.latitude is None) != (self.longitude is None):
            raise ValueError("latitude and longitude must be sent together")
        return self


class RespondRequest(BaseModel):
    action: Literal["PING", "CALL"]


class StatusUpdate(BaseModel):
    status: Literal["NEW", "ACKNOWLEDGED", "DISPATCHED", "RESOLVED", "CANCELLED"]
class ResponderCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    phone: str
    password: str = Field(min_length=8, max_length=128)
    specializations: list[
        Literal["MEDICAL", "FIRE", "ACCIDENT", "POLICE"]
    ]
    available: bool = True

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, value):
        return clean_phone(value)

    @field_validator("password")
    @classmethod
    def validate_responder_password(cls, value):
        return check_password(value)

    @field_validator("specializations")
    @classmethod
    def validate_specializations(cls, value):
        if not value:
            raise ValueError("Select at least one specialization")
        return list(dict.fromkeys(value))


class ResponderAvailability(BaseModel):
    available: bool


class ResponderLocation(BaseModel):
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)


class AssignmentDecision(BaseModel):
    decision: Literal["ACCEPT", "REJECT"]


class DispatchAssignment(BaseModel):
    responder_id: str