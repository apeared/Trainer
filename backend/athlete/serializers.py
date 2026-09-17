from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .models import Athlete


class AthleteSerializer(serializers.ModelSerializer):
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
                "write_only": True,
                "min_length": 8,
            },
        }

    def create(self, validated_data):
        password = validated_data.pop("password")

        athlete = Athlete(**validated_data)
        athlete.set_password(password)
        athlete.save()

        return athlete


class AthleteTokenObtainPairSerializer(TokenObtainPairSerializer):

    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)

        # Optional: put user information inside the JWT
        token["username"] = user.username
        token["role"] = "athlete"

        return token

    def validate(self, attrs):
        data = super().validate(attrs)

        data["user"] = {
            "id": self.user.id,
            "username": self.user.username,
            "email": self.user.email,
            "role": "athlete",
        }

        return data