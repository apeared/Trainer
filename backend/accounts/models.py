from django.db import models
from django.contrib.auth.models import User


class Coach(User):
    class Meta:
        proxy = True
        verbose_name = "Coach"
        verbose_name_plural = "Coaches"


class CoachProfile(models.Model):
    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name="coach_profile"
    )

    phone = models.CharField(
        max_length=15,
        unique=True
    )

    def __str__(self):
        return self.user.username