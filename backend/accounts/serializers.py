from rest_framework import serializers

#serializer for login
class CoachLoginSerializer(serializers.Serializer):

    username = serializers.CharField()

    password = serializers.CharField(
        write_only=True
    )
    remember_me = serializers.BooleanField(default=False)

#serializer for forgot
class CoachForgotPasswordSerializer(serializers.Serializer):
    username = serializers.CharField(
        required=False,
        allow_blank=True
    )

    email = serializers.EmailField(
        required=False,
        allow_blank=True
    )

    def validate(self, attrs):
        username = attrs.get("username")
        email = attrs.get("email")

        if not username and not email:
            raise serializers.ValidationError(
                "نام کاربری یا ایمیل را وارد کنید."
            )

        if username and email:
            raise serializers.ValidationError(
                "فقط نام کاربری یا ایمیل را وارد کنید."
            )

        return attrs