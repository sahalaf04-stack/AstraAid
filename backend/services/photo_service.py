import io
import os
import uuid

from fastapi import HTTPException, UploadFile
from PIL import Image, UnidentifiedImageError

from config import MAX_UPLOAD_BYTES, UPLOAD_DIR

ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}
FORMAT_TO_EXT = {"JPEG": ".jpg", "PNG": ".png", "WEBP": ".webp"}


def save_profile_photo(file: UploadFile) -> str:
    """Validate and store a profile photo. Returns its public path, e.g. /uploads/abc.jpg"""
    if file is None or not file.filename:
        raise HTTPException(status_code=400, detail="Profile photo is required")

    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail="Photo must be a JPG, JPEG, PNG or WEBP file")

    data = file.file.read(MAX_UPLOAD_BYTES + 1)
    if len(data) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail=f"Photo is too large (max {MAX_UPLOAD_BYTES // (1024 * 1024)} MB)")
    if not data:
        raise HTTPException(status_code=400, detail="Photo file is empty")

    # Check the real content, not just the file name
    try:
        with Image.open(io.BytesIO(data)) as img:
            fmt = img.format
            img.verify()
    except (UnidentifiedImageError, OSError, SyntaxError, Image.DecompressionBombError):
        raise HTTPException(status_code=400, detail="File is not a valid image")
    if fmt not in FORMAT_TO_EXT:
        raise HTTPException(status_code=400, detail="Photo must be a JPG, PNG or WEBP image")

    filename = f"{uuid.uuid4().hex}{FORMAT_TO_EXT[fmt]}"  # random name; user input never used in the path
    os.makedirs(UPLOAD_DIR, exist_ok=True)
    with open(os.path.join(UPLOAD_DIR, filename), "wb") as f:
        f.write(data)
    return f"/uploads/{filename}"


def delete_photo(public_path: str | None) -> None:
    if not public_path:
        return
    try:
        os.remove(os.path.join(UPLOAD_DIR, os.path.basename(public_path)))
    except OSError:
        pass
