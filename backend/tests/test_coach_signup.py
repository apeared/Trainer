import pytest
from django.utils import timezone

from accounts.models import User
from coaching.models import Coach
from core.models import AuditEvent
from training.models import Exercise

from .conftest import PASSWORD

pytestmark = pytest.mark.django_db

URL = "/api/auth/coach-signup/"
BODY = {"name": "رضا کریمی", "email": "Reza@Example.com", "password": "Str0ng-pass-9", "appName": "Reza Fit"}


def test_signup_creates_an_active_coach_and_signs_in(api, settings):
    settings.COACH_SIGNUP_TRIAL_DAYS = 14
    settings.COACH_SIGNUP_ATHLETE_CAP = 5
    r = api.anon().post(URL, BODY)
    assert r.status_code == 201, r.content
    assert {"access", "refresh", "user"} <= r.data.keys()
    user = r.json()["user"]
    assert user["role"] == "coach" and user["email"] == "reza@example.com" and user["branding"]["appName"] == "Reza Fit"
    assert user["pending"] is False and user["forcePasswordChange"] is False

    coach = Coach.objects.get(user__email="reza@example.com")
    assert coach.status == "active" and coach.athlete_cap == 5 and coach.validity_days == 14
    assert 13 <= (coach.expires_at - timezone.now()).days <= 14
    assert Exercise.objects.filter(coach=coach).exists()  # starts with the standard library like admin-created coaches
    assert AuditEvent.objects.filter(action="coach.signup", actor=coach.user).count() == 1

    # the token works on the coach API, and the password works on the normal login
    api.credentials(HTTP_AUTHORIZATION="Bearer " + r.data["access"])
    me = api.get("/api/auth/me/")
    assert me.status_code == 200 and me.json()["role"] == "coach"
    assert api.anon().post("/api/auth/login/", {"email": "reza@example.com", "password": BODY["password"], "role": "coach"}).status_code == 200


def test_app_name_defaults_to_the_coach_name_and_zero_means_unlimited(api, settings):
    settings.COACH_SIGNUP_TRIAL_DAYS = 0
    settings.COACH_SIGNUP_ATHLETE_CAP = 0
    r = api.anon().post(URL, {k: v for k, v in BODY.items() if k != "appName"})
    assert r.status_code == 201
    coach = Coach.objects.get(user__email="reza@example.com")
    assert coach.app_name == BODY["name"] and coach.athlete_cap is None and coach.validity_days is None and coach.expires_at is None


def test_duplicate_email_is_refused_case_insensitively(api, coach):
    r = api.anon().post(URL, {**BODY, "email": coach.user.email.upper()})
    assert r.status_code == 400
    assert User.objects.filter(email=coach.user.email).count() == 1


@pytest.mark.parametrize("password", ["", "short1", "1234567"])  # the platform policy is a minimum of 8 characters (same as invites)
def test_short_passwords_are_refused(api, password):
    r = api.anon().post(URL, {**BODY, "password": password})
    assert r.status_code == 400
    assert not User.objects.filter(email="reza@example.com").exists()


def test_invalid_fields_are_refused(api):
    assert api.anon().post(URL, {**BODY, "name": "   "}).status_code == 400
    assert api.anon().post(URL, {**BODY, "email": "not-an-email"}).status_code == 400
    assert api.anon().post(URL, {**BODY, "phone": "123"}).status_code == 400
    assert api.anon().post(URL, {k: v for k, v in BODY.items() if k != "password"}).status_code == 400
    assert not Coach.objects.exists()


def test_signup_cannot_be_used_to_pick_privileged_fields(api):
    r = api.anon().post(URL, {**BODY, "role": "admin", "adminRole": "super", "isStaff": True, "isSuperuser": True, "status": "active", "athleteCap": 9999, "validityDays": 9999})
    assert r.status_code == 201
    user = User.objects.get(email="reza@example.com")
    assert user.role == "coach" and not user.is_staff and not user.is_superuser and user.admin_role == ""
    assert user.coach.athlete_cap != 9999 and user.coach.validity_days != 9999


def test_signup_can_be_switched_off(api, settings):
    settings.COACH_SIGNUP_ENABLED = False
    assert api.anon().post(URL, BODY).status_code == 404
    assert not User.objects.filter(email="reza@example.com").exists()


def test_signup_is_throttled_per_ip(api):
    from rest_framework.throttling import ScopedRateThrottle

    original = ScopedRateThrottle.THROTTLE_RATES
    ScopedRateThrottle.THROTTLE_RATES = {**original, "signup": "3/hour"}
    try:
        codes = [api.anon().post(URL, {**BODY, "email": f"c{i}@example.com"}).status_code for i in range(5)]
    finally:
        ScopedRateThrottle.THROTTLE_RATES = original
    assert codes == [201, 201, 201, 429, 429]


def test_the_new_coach_can_add_an_athlete_but_only_up_to_the_cap(api, settings):
    settings.COACH_SIGNUP_ATHLETE_CAP = 1
    tokens = api.anon().post(URL, BODY).data
    api.credentials(HTTP_AUTHORIZATION="Bearer " + tokens["access"])
    first = api.post("/api/athletes/", {"name": "علی رستمی", "email": "a1@example.com", "invite": False})
    assert first.status_code == 201, first.content
    second = api.post("/api/athletes/", {"name": "نیما", "email": "a2@example.com", "invite": False})
    assert second.status_code in (400, 403), second.content
