import os
from dotenv import load_dotenv

load_dotenv()


def _require(name: str) -> str:
    value = os.getenv(name)

    if not value:
        raise RuntimeError(
            f"Missing environment variable: {name}. "
            "Copy .env.example to .env and fill it in."
        )

    return value


MONGODB_URI = _require("MONGODB_URI")
MONGODB_DB_NAME = os.getenv("MONGODB_DB_NAME", "erescue")

JWT_SECRET = _require("JWT_SECRET")

if JWT_SECRET.startswith("replace-with"):
    raise RuntimeError(
        "JWT_SECRET is still the placeholder. Generate a real secret."
    )

JWT_ALGORITHM = os.getenv("JWT_ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES = int(
    os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "120")
)

# Allow local Vite development addresses.
default_origins = (
    "http://localhost:5173,"
    "http://127.0.0.1:5173"
)

CORS_ORIGINS = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ORIGINS",
        default_origins
    ).split(",")
    if origin.strip()
]

MAX_UPLOAD_BYTES = int(
    os.getenv("MAX_UPLOAD_MB", "2")
) * 1024 * 1024

UPLOAD_DIR = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),
    "uploads"
)

# Reverse geocoding
NOMINATIM_USER_AGENT = os.getenv(
    "NOMINATIM_USER_AGENT",
    "AstraAid-College-Project/1.0"
)

REVERSE_GEOCODING = (
    os.getenv("REVERSE_GEOCODING", "true").lower() != "false"
)

# Admin
ADMIN_EMAIL = os.getenv("ADMIN_EMAIL", "").strip().lower()
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "")

# Emergency categories
CATEGORIES = (
    "MEDICAL",
    "FIRE",
    "ACCIDENT",
    "POLICE"
)

STATUSES = (
    "NEW",
    "ACKNOWLEDGED",
    "DISPATCHED",
    "RESOLVED",
    "CANCELLED"
)

# Voice recording
MAX_VOICE_UPLOAD_BYTES = int(
    os.getenv("MAX_VOICE_UPLOAD_MB", "5")
) * 1024 * 1024

VOICE_UPLOAD_DIR = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),
    "private_voice_recordings"
)

os.makedirs(VOICE_UPLOAD_DIR, exist_ok=True)

TURNSTILE_SECRET_KEY = _require("TURNSTILE_SECRET_KEY")