from django.conf import settings
from django.db import models

from coaching.models import Athlete
from core.uploads import attachment_upload_to, validate_attachment


class Message(models.Model):
    """Coach ↔ athlete chat (C33, M47). There is one thread per athlete, so the athlete is the thread."""

    class Sender(models.TextChoices):
        COACH = "coach"
        ATHLETE = "athlete"

    athlete = models.ForeignKey(Athlete, on_delete=models.CASCADE, related_name="messages")
    sender = models.CharField(max_length=7, choices=Sender.choices)
    sender_user = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name="+")
    text = models.TextField(blank=True)
    attachment = models.FileField(upload_to=attachment_upload_to, blank=True, validators=[validate_attachment])
    # Optional link to an app object, e.g. "workout:42" or "program:7".
    ref = models.CharField(max_length=160, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    read_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["created_at", "id"]


class Device(models.Model):
    """A signed-in app install that receives push notifications (Expo push token)."""

    class Platform(models.TextChoices):
        IOS = "ios"
        ANDROID = "android"
        WEB = "web"

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="devices")
    token = models.CharField(max_length=255, unique=True)
    platform = models.CharField(max_length=8, choices=Platform.choices)
    created_at = models.DateTimeField(auto_now_add=True)
    last_seen_at = models.DateTimeField(auto_now=True)
