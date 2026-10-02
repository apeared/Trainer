"""Regression tests for GitHub issues #62–#64."""

from datetime import timedelta

import pytest
from django.utils import timezone

from training.models import WorkoutLog

pytestmark = pytest.mark.django_db


def test_coach_feedback_reaches_the_athlete(api, coach, assigned, pushes, django_capture_on_commit_callbacks):
    """#62: feedback under a session is pushed and listed in the athlete's notifications, with the text."""
    from messaging.models import Device

    Device.objects.create(user=assigned.user, token="ExponentPushToken[a]", platform="android")
    coach.quiet_hours = False  # the test may run at night
    coach.save()
    log = WorkoutLog.objects.create(athlete=assigned, date=timezone.localdate() - timedelta(days=1), status="completed", focus="پا")
    api.as_user(coach.user)
    with django_capture_on_commit_callbacks(execute=True):
        r = api.post(f"/api/workouts/{log.pk}/feedback/", {"text": "عالی بود، هفته بعد ۵ کیلو اضافه کن"}, format="json")
    assert r.status_code == 200 and r.json()["feedbackAt"]
    assert pushes and pushes[-1]["data"] == {"type": "feedback", "workoutId": log.pk} and "پا" in pushes[-1]["title"]

    api.as_user(assigned.user)
    items = api.get("/api/notifications/").json()["results"]
    fb = next(x for x in items if x["kind"] == "feedback")
    assert fb["workoutId"] == log.pk and fb["text"].startswith("عالی بود") and fb["unread"]
    detail = api.get(f"/api/workouts/{log.pk}/").json()
    assert detail["coachFeedback"] == ["عالی بود، هفته بعد ۵ کیلو اضافه کن"]


def test_progress_trends_for_athlete_and_coach(api, coach, assigned, squat):
    """#63: weight, endurance, aerobic/anaerobic and threshold trends; ranges up to 3 years or everything."""
    from tracking.models import Measurement
    from training.models import LoggedSet

    today = timezone.localdate()
    for i, w in enumerate([86, 85, 84, 83]):
        Measurement.objects.create(athlete=assigned, metric="weight", value=w, date=today - timedelta(days=60 - 20 * i), recorded_by="athlete")
    for d, km, mins, hr in [(40, 5, 27, 150), (20, 5, 25, 158), (5, 6, 33, 165)]:
        log = WorkoutLog.objects.create(athlete=assigned, date=today - timedelta(days=d), status="completed", duration_min=mins, avg_hr=hr, rpe=7)
        log.distance_km = km
        log.save()
        LoggedSet.objects.create(log=log, exercise=squat, slot=0, index=0, target_reps="5", target_value=100, unit="kg", done=True)

    api.as_user(assigned.user)
    p = api.get("/api/me/progress/?days=90").json()
    t = p["trends"]
    assert t["unit"] == "week" and t["weight"]["change"] == -3 and t["threshold"]["hr"] == 165 and t["threshold"]["pace"]
    assert t["totals"]["km"] == 16 and t["totals"]["aerobicMin"] + t["totals"]["anaerobicMin"] == 85
    # 3 years / «all» start at the first logged data (two months here), not years of empty rows
    long = api.get("/api/me/progress/?days=3650").json()["trends"]
    assert long["days"] < 90 and len(long["rows"]) < 15

    api.as_user(coach.user)
    c = api.get(f"/api/athletes/{assigned.pk}/analytics/", {"section": "trends", "days": 730}).json()
    assert c["rows"] and c["weight"]["last"] == 83


def test_saving_an_edited_session_keeps_its_details(api, assigned):
    """#64: «ویرایش تمرین» then save recounts the status but keeps duration, RPE and heart rate."""
    api.as_user(assigned.user)
    log = api.post("/api/workouts/start/").json()
    first = log["sets"][0]["id"] if log["sets"] else None
    api.post(f"/api/workouts/{log['id']}/finish/", {"rpe": 8, "durationMin": 50, "avgHr": 140}, format="json")
    if first:
        api.patch(f"/api/sets/{first}/", {"done": True}, format="json")
    r = api.post(f"/api/workouts/{log['id']}/finish/", {}, format="json").json()
    w = WorkoutLog.objects.get(pk=log["id"])
    assert w.rpe == 8 and w.duration_min == 50 and w.avg_hr == 140 and r["durationMin"] == 50
