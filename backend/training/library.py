"""The standard exercise library (#39): ~140 bodybuilding, running and mobility exercises with photos,
installed into a coach's own library. Photos are stored once under `library/` in media storage and
shared by every coach (`Exercise.stock_image`); a coach's own photo or video replaces them per exercise."""

import json
from functools import cache
from pathlib import Path

from django.core.files import File
from django.core.files.storage import default_storage

from .models import Exercise

DIR = Path(__file__).parent / "library"


@cache
def entries() -> list[dict]:
    return json.loads((DIR / "exercises.json").read_text(encoding="utf-8"))  # Windows defaults to cp1252


def _stock(image: str) -> str:
    """Storage path of a library photo, uploaded the first time it's needed."""
    path = f"library/{image}"
    if not default_storage.exists(path):
        with open(DIR / "images" / image, "rb") as f:
            path = default_storage.save(path, File(f))
    return path


def install(coach) -> int:
    """Adds the library exercises the coach doesn't have yet (by name) and gives their existing
    same-named exercises the library photo when they have none. Returns how many were added."""
    have = {e.name: e for e in Exercise.objects.filter(coach=coach)}
    new = []
    for row in entries():
        stock = _stock(row["image"])
        old = have.get(row["name"])
        if old is not None:
            if not old.image and not old.stock_image:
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
