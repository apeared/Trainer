"""Email delivery: one-time codes by email, and SMTP failures surfacing as `email_failed` (issue #27)."""

import re
import smtplib
from datetime import timedelta

import pytest
from django.core import mail
from django.core.management import call_command
from django.utils import timezone

from accounts.models import OTP_ALPHABET, EmailOTP, Invite

from .conftest import make_athlete
from .test_auth import login

pytestmark = pytest.mark.django_db
ME = "masoud13masoud83@gmail.com"


def code_in(message) -> str:
    return re.search(rf"\b[{OTP_ALPHABET}]{{8}}\b", message.body).group(0)


def test_code_is_eight_letters_and_digits_and_single_use(api):
    assert api.anon().post("/api/auth/otp/send/", {"email": ME}).status_code == 204
    assert mail.outbox[0].to == [ME]
    code = code_in(mail.outbox[0])
    assert len(code) == 8 and code.isalnum() and code.isupper()
    assert api.post("/api/auth/otp/verify/", {"email": ME, "otp": code.lower()}).json() == {"verified": True}
    r = api.post("/api/auth/otp/verify/", {"email": ME, "otp": code})
    assert r.status_code == 400 and r.json()["code"] == "invalid_code"


def test_code_dies_after_five_wrong_guesses_and_expires(api):
    api.anon().post("/api/auth/otp/send/", {"email": ME})
    code = code_in(mail.outbox[0])
    for _ in range(EmailOTP.MAX_ATTEMPTS):
        assert api.post("/api/auth/otp/verify/", {"email": ME, "otp": "AAAAAAAA"}).status_code == 400
    assert api.post("/api/auth/otp/verify/", {"email": ME, "otp": code}).status_code == 400
    EmailOTP.objects.all().delete()
    api.post("/api/auth/otp/send/", {"email": ME})
    EmailOTP.objects.update(expires_at=timezone.now() - timedelta(seconds=1))
    assert api.post("/api/auth/otp/verify/", {"email": ME, "otp": code_in(mail.outbox[-1])}).status_code == 400


def test_resend_waits_a_minute_and_replaces_the_old_code(api):
    api.anon().post("/api/auth/otp/send/", {"email": ME})
    api.post("/api/auth/otp/send/", {"email": ME})
    assert len(mail.outbox) == 1
    first = code_in(mail.outbox[0])
    EmailOTP.objects.update(created_at=timezone.now() - EmailOTP.RESEND_AFTER)
    api.post("/api/auth/otp/send/", {"email": ME})
    assert len(mail.outbox) == 2
    assert api.post("/api/auth/otp/verify/", {"email": ME, "otp": first}).status_code == 400
    assert api.post("/api/auth/otp/verify/", {"email": ME, "otp": code_in(mail.outbox[1])}).status_code == 200


def test_reset_password_with_code(api, coach):
    make_athlete(coach, email=ME, name="مسعود")
    r = api.anon().post("/api/auth/otp/send/", {"email": "nobody@example.com", "purpose": "password_reset"})
    assert r.status_code == 204 and not mail.outbox
    api.post("/api/auth/otp/send/", {"email": ME, "purpose": "password_reset"})
    code = code_in(mail.outbox[0])
    # a password-reset code doesn't verify an email, and vice versa
    assert api.post("/api/auth/otp/verify/", {"email": ME, "otp": code}).status_code == 400
    assert api.post("/api/auth/otp/reset-password/", {"email": ME, "otp": code, "password": "Masoud-new-1"}).status_code == 204
    assert login(api, ME, "Masoud-new-1").status_code == 200
    assert api.anon().post("/api/auth/otp/reset-password/", {"email": ME, "otp": code, "password": "Other-pass-2"}).status_code == 400


def test_smtp_failure_is_reported_and_rolled_back(api, coach, monkeypatch):
    athlete = make_athlete(coach, email=ME, name="مسعود", with_user=False)
    api.as_user(coach.user)
    assert api.post(f"/api/athletes/{athlete.pk}/invite/", {"send": True}).status_code == 200
    assert mail.outbox[0].to == [ME] and "/invite/" in mail.outbox[0].body

    def refuse(*a, **k):
        raise smtplib.SMTPAuthenticationError(535, b"Username and Password not accepted")

    monkeypatch.setattr("accounts.emails.send_mail", refuse)
    r = api.post(f"/api/athletes/{athlete.pk}/invite/", {"send": True})
    assert r.status_code == 502 and r.json()["code"] == "email_failed"
    assert Invite.objects.usable().filter(athlete=athlete).count() == 1  # the earlier link still works
    r = api.post("/api/athletes/", {"name": "نفر جدید", "email": "new@example.com", "invite": "email"})
    assert r.status_code == 502 and not coach.athletes.filter(email="new@example.com").exists()
    assert api.anon().post("/api/auth/otp/send/", {"email": ME}).status_code == 502


def test_send_test_email_command(capsys):
    call_command("send_test_email", ME)
    assert mail.outbox[0].to == [ME] and "Sent to" in capsys.readouterr().out
