"""Upload paths and size/type validators (limits from the design, configured in settings)."""

import os
import uuid

from django.conf import settings
from django.core.exceptions import ValidationError

IMAGE_EXTS = {".png", ".jpg", ".jpeg", ".webp", ".svg"}
VIDEO_EXTS = {".mp4", ".mov", ".webm", ".m4v"}


def _path(folder: str, filename: str) -> str:
    return f"{folder}/{uuid.uuid4().hex}{os.path.splitext(filename)[1].lower()}"


def photo_upload_to(instance, filename):
    return _path("photos", filename)


def logo_upload_to(instance, filename):
    return _path("logos", filename)


def video_upload_to(instance, filename):
    return _path("videos", filename)


def image_upload_to(instance, filename):
    return _path("images", filename)


def document_upload_to(instance, filename):
    return _path("documents", filename)


def attachment_upload_to(instance, filename):
    return _path("attachments", filename)


def _check(f, exts: set[str], max_bytes: int, label: str) -> None:
    ext = os.path.splitext(f.name)[1].lower()
    if ext not in exts:
        raise ValidationError(f"{label}: allowed types are {', '.join(sorted(exts))}.")
    if f.size > max_bytes:
        raise ValidationError(f"{label}: maximum size is {max_bytes // (1024 * 1024)} MB.")


def validate_logo(f):
    _check(f, IMAGE_EXTS, settings.MAX_LOGO_BYTES, "Logo")


def validate_photo(f):
    _check(f, IMAGE_EXTS - {".svg"}, settings.MAX_PHOTO_BYTES, "Photo")


def validate_video(f):
    _check(f, VIDEO_EXTS, settings.MAX_VIDEO_BYTES, "Video")


def validate_attachment(f):
    _check(f, IMAGE_EXTS - {".svg"} | VIDEO_EXTS | {".pdf"}, settings.MAX_PHOTO_BYTES, "Attachment")


def validate_document(f):
    _check(f, {".pdf", ".jpg", ".jpeg", ".png", ".webp", ".doc", ".docx"}, 10 * 1024 * 1024, "Document")
