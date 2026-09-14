from rest_framework import serializers

#serializer for login
class CoachLoginSerializer(serializers.Serializer):

    username = serializers.CharField()

    password = serializers.CharField(
        write_only=True
    )

#serializer for forgot
class CoachForgotPasswordSerializer(serializers.Serializer):

    username = serializers.CharField()

    email = serializers.EmailField()