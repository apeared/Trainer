import pytest

from messaging import push
from messaging.models import Device

pytestmark = pytest.mark.django_db


def test_unregistered_push_tokens_are_removed(athlete, monkeypatch):
    Device.objects.create(user=athlete.user, token="ExponentPushToken[gone]", platform="android")
    monkeypatch.setattr(push, "_post", lambda m: {"data": [{"status": "error", "details": {"error": "DeviceNotRegistered"}}]})
    push._deliver([{"to": "ExponentPushToken[gone]"}])
    assert not Device.objects.exists()


def test_ending_sessions_forgets_push_tokens(athlete):
    Device.objects.create(user=athlete.user, token="ExponentPushToken[x]", platform="ios")
    athlete.user.end_sessions()
    assert not Device.objects.exists()


def test_push_backends(athlete, settings, monkeypatch, pushes, caplog):
    """Push is optional: log / off never call out; webhook posts once with every token, signed."""
    import hashlib
    import hmac
    import json

    Device.objects.create(user=athlete.user, token="pushe-token-12345", platform="android")
    settings.PUSH_BACKEND = "log"
    with caplog.at_level("INFO", logger="messaging.push"):
        push.send(["pushe-token-12345"], "مربی", "سلام")
    assert "سلام" in caplog.text and pushes == []

    calls = []

    def fake_urlopen(req, timeout=0):
        import io

        calls.append(req)
        return io.BytesIO(json.dumps({"invalid": ["pushe-token-12345"]}).encode())

    settings.PUSH_BACKEND = "webhook"
    settings.PUSH_WEBHOOK_URL = "https://relay.example/push"
    settings.PUSH_WEBHOOK_SECRET = "s3cret"
    monkeypatch.setattr("urllib.request.urlopen", fake_urlopen)
    push.send(["pushe-token-12345"], "مربی", "سلام", {"type": "message"})
    body = calls[0].data
    assert json.loads(body) == {"tokens": ["pushe-token-12345"], "title": "مربی", "body": "سلام", "data": {"type": "message"}}
    sig = "sha256=" + hmac.new(b"s3cret", body, hashlib.sha256).hexdigest()
    assert calls[0].get_header("X-baseline-signature") == sig
    assert not Device.objects.exists()  # the relay said the token is dead

    settings.PUSH_BACKEND = "off"
    push.send(["x" * 20], "a", "b")
    assert len(calls) == 1


def test_device_token_format_follows_the_backend(api, athlete, settings):
    api.as_user(athlete.user)
    assert api.post("/api/devices/", {"token": "pushe-token-12345", "platform": "android"}).status_code == 400
    settings.PUSH_BACKEND = "webhook"
    assert api.post("/api/devices/", {"token": "pushe-token-12345", "platform": "android"}).status_code == 201


def test_athlete_in_app_notifications(api, coach, assigned):
    """Without push the athlete still sees coach messages, plan changes and the check-in reminder."""
    from datetime import timedelta

    from django.utils import timezone

    from messaging.models import Message
    from training.models import Program

    athlete = assigned
    Program.objects.filter(pk=athlete.program_id).update(created_at=timezone.now() - timedelta(days=30))
    api.as_user(coach.user)
    api.post("/api/messages/", {"athlete": athlete.pk, "text": "ست آخر رو سنگین‌تر بزن"})
    api.put(f"/api/nutrition-plans/{athlete.pk}/", {"targets": {"kcal": 2400, "protein": 150, "carbs": 250, "fat": 70, "waterL": 3},
            "meals": [{"name": "صبحانه", "foods": []}]}, format="json")  # fmt: skip
    copy = Program.objects.get(pk=athlete.program_id)
    copy.name = copy.name + " "
    copy.save()

    api.as_user(athlete.user)
    r = api.get("/api/notifications/").json()
    kinds = {x["kind"] for x in r["results"]}
    assert {"message", "nutrition", "program"} <= kinds and r["unread"] == len(r["results"])
    msg = next(x for x in r["results"] if x["kind"] == "message")
    assert msg["value"] == 1 and msg["text"] == "ست آخر رو سنگین‌تر بزن"
    assert api.post("/api/notifications/read/").status_code == 204
    assert api.get("/api/notifications/").json()["unread"] == 0
    assert Message.objects.filter(athlete=athlete).count() == 1
