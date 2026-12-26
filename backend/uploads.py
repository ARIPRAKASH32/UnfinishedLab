import uuid
from pathlib import Path
from flask import current_app

MAX_IMAGES = 4
MAX_IMAGE_BYTES = 5 * 1024 * 1024  # 5 MB


def detect_image_ext(header: bytes) -> str | None:
    if header.startswith(b"\xff\xd8\xff"):
        return ".jpg"
    if header.startswith(b"\x89PNG\r\n\x1a\n"):
        return ".png"
    if len(header) >= 12 and header[:4] == b"RIFF" and header[8:12] == b"WEBP":
        return ".webp"
    return None


def save_uploaded_images(files) -> tuple[list[str], str | None]:
    valid_files = [f for f in (files or []) if f and getattr(f, "filename", "")]
    if len(valid_files) > MAX_IMAGES:
        return [], f"You can upload at most {MAX_IMAGES} images."

    upload_dir = Path(current_app.config["UPLOAD_FOLDER"])
    upload_dir.mkdir(parents=True, exist_ok=True)
    saved_urls = []

    for f in valid_files:
        data = f.read()
        if len(data) == 0:
            return [], "Uploaded image file is empty."
        if len(data) > MAX_IMAGE_BYTES:
            return [], "Each image must be 5 MB or smaller."
        ext = detect_image_ext(data[:16])
        if ext is None:
            return [], "Only real JPG, PNG, or WEBP images are allowed."
        filename = f"{uuid.uuid4().hex}{ext}"
        (upload_dir / filename).write_bytes(data)
        saved_urls.append(f"/uploads/{filename}")

    return saved_urls, None
