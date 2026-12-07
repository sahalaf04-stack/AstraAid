
from pymongo import MongoClient, ASCENDING, DESCENDING

from config import MONGODB_URI, MONGODB_DB_NAME


# =====================================================
# DATABASE CONNECTION
# =====================================================

client = MongoClient(
    MONGODB_URI,
    serverSelectionTimeoutMS=5000
)

db = client[MONGODB_DB_NAME]


# =====================================================
# COLLECTIONS
# =====================================================

users_col = db["users"]
admins_col = db["admins"]
alerts_col = db["emergency_alerts"]
notifications_col = db["notifications"]

# Demo OTP verification collection
demo_otps_col = db["demo_otps"]

# Smart Dispatch and Live Emergency Tracking
responders_col = db["responders"]


# =====================================================
# DATABASE INDEXES
# =====================================================

def create_indexes() -> None:
    """Create database indexes safely."""

    # -------------------------------------------------
    # USERS
    # -------------------------------------------------

    users_col.create_index(
        [("email", ASCENDING)],
        unique=True
    )

    # -------------------------------------------------
    # ADMINS
    # -------------------------------------------------

    admins_col.create_index(
        [("email", ASCENDING)],
        unique=True
    )

    # -------------------------------------------------
    # EMERGENCY ALERTS
    # -------------------------------------------------

    alerts_col.create_index(
        [("category", ASCENDING)]
    )

    alerts_col.create_index(
        [("status", ASCENDING)]
    )

    alerts_col.create_index(
        [("user_id", ASCENDING)]
    )

    alerts_col.create_index(
        [("created_at", DESCENDING)]
    )

    alerts_col.create_index(
        [("user_id", ASCENDING), ("client_id", ASCENDING)],
        sparse=True
    )

    alerts_col.create_index(
        [("admin_seen", ASCENDING)]
    )

    # Smart dispatch indexes
    alerts_col.create_index(
        [("responder_id", ASCENDING)]
    )

    alerts_col.create_index(
        [("assignment_status", ASCENDING)]
    )

    # -------------------------------------------------
    # NOTIFICATIONS
    # -------------------------------------------------

    notifications_col.create_index(
        [("user_id", ASCENDING), ("created_at", DESCENDING)]
    )

    # -------------------------------------------------
    # DEMO OTP
    # -------------------------------------------------

    # One active OTP record per phone number.
    demo_otps_col.create_index(
        [("phone", ASCENDING)],
        unique=True
    )

    # -------------------------------------------------
    # RESPONDERS
    # -------------------------------------------------

    responders_col.create_index(
        [("email", ASCENDING)],
        unique=True
    )

    responders_col.create_index(
        [("available", ASCENDING)]
    )

    responders_col.create_index(
        [("active", ASCENDING)]
    )

    responders_col.create_index(
        [("specializations", ASCENDING)]
    )

    responders_col.create_index(
        [("current_location.updated_at", DESCENDING)]
    )


# =====================================================
# DATABASE HEALTH CHECK
# =====================================================

def ping_database() -> bool:
    """Check whether MongoDB is reachable."""

    client.admin.command("ping")

    return True