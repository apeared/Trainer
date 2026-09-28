import hashlib
import secrets
from datetime import timedelta

from django.conf import settings
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.db import models
from django.utils import timezone

from core.uploads import photo_upload_to, validate_photo


class UserManager(BaseUserManager):
    use_in_migrations = True

    def create_user(self, email, password=None, **extra):
        if not email:
            raise ValueError("Email is required")
        user = self.model(email=self.normalize_email(email).lower(), **extra)
        if password:
            user.set_password(password)
        else:
            user.set_unusable_password()
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra):
        extra.update(role=User.Role.ADMIN, admin_role=User.AdminRole.SUPER, is_staff=True, is_superuser=True)
        return self.create_user(email, password, **extra)


class User(AbstractBaseUser, PermissionsMixin):
    """One login for every role. Coaches and athletes have a profile (`user.coach` / `user.athlete`)."""

    class Role(models.TextChoices):
        ADMIN = "admin", "مدیر"
        COACH = "coach", "مربی"
        ATHLETE = "athlete", "ورزشکار"

    class AdminRole(models.TextChoices):
        SUPER = "super", "مدیر ارشد"
        SUPPORT = "support", "مدیر پشتیبانی"

    class Theme(models.TextChoices):
        LIGHT = "light"
        DARK = "dark"
        SYSTEM = "system"

    email = models.EmailField(unique=True)
    name = models.CharField(max_length=120)
    role = models.CharField(max_length=10, choices=Role.choices)
    admin_role = models.CharField(max_length=10, choices=AdminRole.choices, blank=True)
    phone = models.CharField(max_length=20, blank=True)
    photo = models.ImageField(upload_to=photo_upload_to, blank=True, validators=[validate_photo])
    theme = models.CharField(max_length=6, choices=Theme.choices, default=Theme.SYSTEM)
    two_factor = models.BooleanField(default=False)
    # TOTP (RFC 6238). The pending secret holds a setup that hasn't been confirmed with a code yet.
    totp_secret = models.CharField(max_length=64, blank=True)
    totp_pending_secret = models.CharField(max_length=64, blank=True)
    totp_last_step = models.BigIntegerField(null=True, blank=True, help_text="Last accepted time step (replay protection).")
    recovery_codes = models.JSONField(default=list, blank=True, help_text="SHA-256 hashes of unused recovery codes.")
    force_password_change = models.BooleanField(default=False)
    # Incremented to end every session of the user (password change, deactivation). Tokens carry it.
    session_epoch = models.PositiveIntegerField(default=0)
    notifications_seen_at = models.DateTimeField(null=True, blank=True, help_text="Top-bar notifications newer than this are unread.")
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    date_joined = models.DateTimeField(default=timezone.now)

    objects = UserManager()

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["name"]

    class Meta:
        ordering = ["name"]

    def __str__(self) -> str:
        return f"{self.name} <{self.email}>"

    @property
    def pending(self) -> bool:
        """Invited but has not set a password yet."""
        return not self.has_usable_password()

    def end_sessions(self) -> None:
        self.session_epoch += 1
        self.save(update_fields=["session_epoch"])
        self.notify_sessions_ended()

    def notify_sessions_ended(self) -> None:
        """Close this user's open WebSockets and forget their push tokens."""
        from messaging.models import Device
        from messaging.realtime import send_to_users

        Device.objects.filter(user=self).delete()
        send_to_users([self.pk], {"type": "session.end"})

    @property
    def mfa_required(self) -> bool:
        """Whether the platform policy (A08 › Security) requires 2FA for this user's role."""
        from core.models import PlatformSettings

        if self.role == self.Role.ADMIN:
            return PlatformSettings.load().require_admin_2fa
        if self.role == self.Role.COACH:
            return PlatformSettings.load().require_coach_2fa
        return False

    @property
    def mfa_setup_required(self) -> bool:
        """Required by policy but not set up yet: only the auth endpoints work until it is."""
        return not self.two_factor and self.mfa_required

    def sign_in_block_reason(self) -> str | None:
        """Why this user may not use the API right now (None = allowed)."""
        if not self.is_active:
            return "inactive"
        if self.role == self.Role.COACH:
            coach = getattr(self, "coach", None)
            if coach is None or coach.effective_status != "active":
                return "coach_inactive"
        if self.role == self.Role.ATHLETE:
            athlete = getattr(self, "athlete", None)
            if athlete is None or athlete.status != "active":
                return "athlete_inactive"
        return None


def _hash(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


class TokenQuerySet(models.QuerySet):
    def usable(self):
        return self.filter(used_at__isnull=True, expires_at__gt=timezone.now())

    def by_token(self, token: str):
        return self.filter(token_hash=_hash(token))


class OneTimeToken(models.Model):
    """Single-use link token. Only the SHA-256 hash is stored; the raw token exists in the link only."""

    token_hash = models.CharField(max_length=64, unique=True)
    expires_at = models.DateTimeField()
    used_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name="+")

    objects = TokenQuerySet.as_manager()

    LIFETIME = timedelta(days=1)
    PATH = ""

    class Meta:
        abstract = True

    @classmethod
    def issue(cls, created_by=None, **fields):
        """Create a token; returns `(instance, raw_token)`."""
        raw = secrets.token_urlsafe(32)
        obj = cls.objects.create(token_hash=_hash(raw), expires_at=timezone.now() + cls.LIFETIME, created_by=created_by, **fields)
        return obj, raw

    @classmethod
    def url_for(cls, raw: str) -> str:
        return f"{settings.FRONTEND_URL}/{cls.PATH}/{raw}"

    @property
    def expired(self) -> bool:
        return self.expires_at <= timezone.now()

    @property
    def usable(self) -> bool:
        return self.used_at is None and not self.expired

    def consume(self) -> None:
        self.used_at = timezone.now()
        self.save(update_fields=["used_at"])


class Invite(OneTimeToken):
    """Invite link: valid 7 days, single use. Issuing a new one revokes the previous ones for that person."""

    class Kind(models.TextChoices):
        ADMIN = "admin"
        COACH = "coach"
        ATHLETE = "athlete"

    kind = models.CharField(max_length=10, choices=Kind.choices)
    email = models.EmailField()
    user = models.ForeignKey(User, null=True, blank=True, on_delete=models.CASCADE, related_name="invites")
    athlete = models.ForeignKey("coaching.Athlete", null=True, blank=True, on_delete=models.CASCADE, related_name="invites")

    LIFETIME = timedelta(days=7)
    PATH = "invite"

    class Meta:
        ordering = ["-created_at"]


class ResetToken(OneTimeToken):
    """Password reset link: valid 24 hours, single use."""

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="reset_tokens")

    LIFETIME = timedelta(hours=24)
    PATH = "reset"

    class Meta:
        ordering = ["-created_at"]


OTP_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"  # letters + digits, without look-alikes (0/O, 1/I)
OTP_LENGTH = 8


class EmailOTPQuerySet(models.QuerySet):
    def live(self, email: str, purpose: str):
        return self.filter(email=email.lower(), purpose=purpose, used_at__isnull=True, expires_at__gt=timezone.now())


class EmailOTP(models.Model):
    """One-time alphanumeric code sent by email (e.g. `K7PX3M9Q`). Only its hash is stored; a code dies
    after use, after `MAX_ATTEMPTS` wrong guesses, or when a newer code is issued for the same email/purpose."""

    class Purpose(models.TextChoices):
        VERIFY_EMAIL = "verify_email"
        PASSWORD_RESET = "password_reset"

    email = models.EmailField(db_index=True)
    purpose = models.CharField(max_length=20, choices=Purpose.choices)
    code_hash = models.CharField(max_length=64)
    attempts = models.PositiveSmallIntegerField(default=0)
    expires_at = models.DateTimeField()
    used_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    objects = EmailOTPQuerySet.as_manager()

    MAX_ATTEMPTS = 5
    RESEND_AFTER = timedelta(seconds=60)

    class Meta:
        ordering = ["-created_at"]

    @staticmethod
    def hash(email: str, code: str) -> str:
        return hashlib.sha256(f"{settings.SECRET_KEY}:{email.lower()}:{code.strip().upper()}".encode()).hexdigest()

    @classmethod
    def issue(cls, email: str, purpose: str) -> tuple["EmailOTP", str]:
        """New code for `email`; older live codes for the same purpose stop working. Returns `(otp, raw_code)`."""
        email = email.lower()
        code = "".join(secrets.choice(OTP_ALPHABET) for _ in range(OTP_LENGTH))
        cls.objects.live(email, purpose).update(expires_at=timezone.now())
        expires = timezone.now() + timedelta(minutes=settings.EMAIL_OTP_MINUTES)
        return cls.objects.create(email=email, purpose=purpose, code_hash=cls.hash(email, code), expires_at=expires), code

    def check_code(self, code: str) -> bool:
        """Counts the attempt; a match consumes the code."""
        if self.attempts >= self.MAX_ATTEMPTS:
            return False
        if secrets.compare_digest(self.code_hash, self.hash(self.email, code)):
            self.used_at = timezone.now()
            self.save(update_fields=["used_at"])
            return True
        self.attempts += 1
        self.save(update_fields=["attempts"])
        return False
