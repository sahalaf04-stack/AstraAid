from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pymongo.errors import PyMongoError

from config import ADMIN_EMAIL, ADMIN_PASSWORD, CORS_ORIGINS, UPLOAD_DIR
from database import admins_col, create_indexes, ping_database
from routers import admin, auth, emergencies, notifications, user, nearby_services, responders
from utils.helpers import now_utc
from utils.security import hash_password


def seed_admin() -> None:
    """Create the first admin from .env if no admin with that email exists."""
    if not ADMIN_EMAIL or not ADMIN_PASSWORD:
        print("ADMIN_EMAIL / ADMIN_PASSWORD not set: no admin account was created.")
        return
    if admins_col.find_one({"email": ADMIN_EMAIL}):
        return
    admins_col.insert_one({"email": ADMIN_EMAIL, "hashed_password": hash_password(ADMIN_PASSWORD), "created_at": now_utc()})
    print(f"Admin account created for {ADMIN_EMAIL}")


@asynccontextmanager
async def lifespan(app: FastAPI):
    try:
        ping_database()
        create_indexes()
        seed_admin()
        print("MongoDB connected, indexes ready.")
    except PyMongoError as e:
        print(f"MongoDB connection FAILED: {e}")
    yield


app = FastAPI(title="E-Rescue API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

app.include_router(auth.router)
app.include_router(user.router)
app.include_router(emergencies.router)
app.include_router(admin.router)
app.include_router(notifications.router)
app.include_router(nearby_services.router)
app.include_router(responders.router)


@app.get("/api/health", tags=["System"])
def health_check():
    try:
        ping_database()
    except PyMongoError:
        raise HTTPException(status_code=503, detail="Database unavailable")
    return {"status": "ok", "database": "connected"}
