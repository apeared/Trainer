"""The standard exercise library (#39, #48): ~150 bodybuilding, running, cycling, swimming and mobility
exercises with illustrations (RepDB, downloaded on install) or bundled photos as a fallback,
installed into a coach's own library. Photos are stored once under `library/` in media storage and
shared by every coach (`Exercise.stock_image`); a coach's own photo or video replaces them per exercise."""

import json
import urllib.error
import urllib.request
from functools import cache
from pathlib import Path

from django.conf import settings
from django.core.files import File
from django.core.files.base import ContentFile
from django.core.files.storage import default_storage

from .models import Exercise

DIR = Path(__file__).parent / "library"


@cache
def entries() -> list[dict]:
    return json.loads((DIR / "exercises.json").read_text(encoding="utf-8"))  # Windows defaults to cp1252


def _stock(image: str | None) -> str:
    """Storage path of a bundled library photo, uploaded the first time it's needed ("" if none)."""
    if not image:
        return ""
    path = f"library/{image}"
    if not default_storage.exists(path):
        with open(DIR / "images" / image, "rb") as f:
            path = default_storage.save(path, File(f))
    return path


_failed: set[str] = set()


def _illustration(slug: str | None) -> str:
    """Storage path of an illustrated pose (flat style, one consistent character) from RepDB's free
    tier, downloaded once. Their licence allows in-app use with attribution but not redistributing the
    images, so they aren't in this repo. "" when unavailable (offline, blocked, turned off)."""
    if not slug or not settings.EXERCISE_ILLUSTRATIONS or slug in _failed:
        return ""
    path = f"library/illustrations/{slug}.webp"
    if default_storage.exists(path):
        return path
    for pose in ("peak", "main", "start"):
        url = settings.EXERCISE_ILLUSTRATION_URL.format(id=slug, pose=pose)
        try:
            with urllib.request.urlopen(url, timeout=15) as res:  # noqa: S310 - configured https URL
                data = res.read()
        except (urllib.error.URLError, TimeoutError, OSError):
            continue
        if data[:4] == b"RIFF":  # a WebP image, not an error page
            return default_storage.save(path, ContentFile(data))
    _failed.add(slug)
    return ""


def _is_library(path: str) -> bool:
    return path.startswith("library/")


def install(coach) -> int:
    """Adds the library exercises the coach doesn't have yet (by name) and gives their existing
    same-named exercises the library photo when they have none. Returns how many were added."""
    have = {e.name: e for e in Exercise.objects.filter(coach=coach)}
    new = []
    for row in entries():
        stock = _illustration(row.get("illustration")) or _stock(row.get("image"))
        old = have.get(row["name"])
        if old is not None:
            # Fill a missing picture, or upgrade a library photo to the illustration; a coach's own
            # upload (`image`) always wins and is never touched.
            upgrade = old.stock_image != stock and _is_library(old.stock_image) and "/illustrations/" in stock
            if stock and not old.image and (not old.stock_image or upgrade):
                old.stock_image = stock
                old.save(update_fields=["stock_image"])
            continue
        new.append(
            Exercise(
                coach=coach,
                name=row["name"],
                sport=row["sport"],
                category=row["category"],
                equipment=row["equipment"],
                difficulty=row["difficulty"],
                measure=row["measure"],
                unit=row["unit"],
                metrics=row["metrics"],
                description=row["description"],
                stock_image=stock,
            )
        )
    Exercise.objects.bulk_create(new)
    return len(new)
