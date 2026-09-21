from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers

from .models import Athlete


class AthleteRegisterSerializer(serializers.ModelSerializer):

    class Meta:
        model = Athlete
        fields = (
            "username",
            "email",
            "password",
            "phone_number",
        )
        extra_kwargs = {
            "password": {
                "write_only": True
            }
        }

    def validate_password(self, value):
        validate_password(value)
        return value

    def validate_email(self, value):
        return value.lower().strip()

    def validate_username(self, value):
        return value.strip()

    def validate_phone_number(self, value):
        value = value.strip()

        if not value.isdigit():
            raise serializers.ValidationError(
                "Phone number must contain only digits."
            )

        return value

    def create(self, validated_data):
        return Athlete.objects.create_user(
            **validated_data
        )