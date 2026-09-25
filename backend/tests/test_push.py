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
