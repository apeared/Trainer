from django.db import models

# Create your models here.
from django.contrib.auth.models import User
class Coach(User):
    class Meta:
        proxy = True
        verbose_name = "Coach"
        verbose_name_plural = "Coaches"