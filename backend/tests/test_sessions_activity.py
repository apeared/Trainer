"""Device sessions (sign-in per device, ended by the user or an admin) and admin activity analytics."""

import pytest
from rest_framework.test import APIClient

from messaging.models import Device
from tests.conftest import PASSWORD

pytestmark = pytest.mark.django_db


def sign_in(email, client="panel", ua="Mozilla/5.0 (Windows NT 10.0) Chrome/130.0 Safari/537.36"):
    c = APIClient(HTTP_USER_AGENT=ua, HTTP_X_CLIENT=client)
    r = c.post("/api/auth/login/", {"email": email, "password": PASSWORD}, format="json").json()
    c.credentials(HTTP_AUTHORIZATION="Bearer " + r["access"])
    return c, r


def test_each_sign_in_is_a_device_session_the_user_can_end(athlete):
    phone, p = sign_in(athlete.user.email, "app-android", "okhttp/4.12")
    laptop, _ = sign_in(athlete.user.email, "app-web", "Mozilla/5.0 (Macintosh; Intel Mac OS X 14) Safari/605.1.15")
    phone.post("/api/devices/", {"token": "ExponentPushToken[p]", "platform": "android"}, format="json")

    rows = laptop.get("/api/auth/sessions/").json()
    assert {r["device"] for r in rows} == {"اپ اندروید", "اپ وب · Safari · macOS"}
    assert [r["current"] for r in rows if r["device"].startswith("اپ وب")] == [True]

    other = next(r for r in rows if not r["current"])
    assert laptop.delete(f"/api/auth/sessions/{other['id']}/").status_code == 204
    assert phone.get("/api/auth/me/").status_code == 401  # the phone is signed out…
    assert APIClient().post("/api/auth/refresh/", {"refresh": p["refresh"]}, format="json").status_code == 401
    assert not Device.objects.filter(token="ExponentPushToken[p]").exists()  # …and gets no more pushes
    assert laptop.get("/api/auth/me/").status_code == 200  # this device stays signed in
    assert [r["current"] for r in laptop.get("/api/auth/sessions/").json()] == [True]


def test_sign_out_everywhere_else_and_no_limit_on_sign_ins(coach):
    devices = [sign_in(coach.user.email)[0] for _ in range(5)]  # no limit
    assert len(devices[0].get("/api/auth/sessions/").json()) == 5
    assert devices[0].post("/api/auth/sessions/end-others/").json() == {"ended": 4}
    assert devices[1].get("/api/auth/me/").status_code == 401 and devices[0].get("/api/auth/me/").status_code == 200


def test_logout_ends_that_session(coach):
    c, r = sign_in(coach.user.email)
    c.post("/api/auth/logout/", {"refresh": r["refresh"]}, format="json")
    assert c.get("/api/auth/me/").status_code == 401
    assert coach.user.login_sessions.get().ended_by == "logout"


def test_admin_sees_and_ends_a_users_sessions(api, admin, support, coach, athlete):
    a1, _ = sign_in(athlete.user.email, "app-android", "okhttp/4.12")
    a2, _ = sign_in(athlete.user.email, "app-web")
    api.as_user(admin)
    rows = api.get(f"/api/admin/users/{athlete.user_id}/sessions/").json()
    assert len(rows) == 2
    android = next(r for r in rows if r["client"] == "app-android")
    assert api.delete(f"/api/admin/users/{athlete.user_id}/sessions/{android['id']}/").status_code == 204
    assert a1.get("/api/auth/me/").status_code == 401 and a2.get("/api/auth/me/").status_code == 200
    assert api.post(f"/api/admin/users/{athlete.user_id}/sessions/").status_code == 200
    assert a2.get("/api/auth/me/").status_code == 401
    # Support admins (no `cm` in the default matrix) can't touch coaches' sessions.
    assert api.as_user(support).get(f"/api/admin/users/{coach.user_id}/sessions/").status_code == 403
