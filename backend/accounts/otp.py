"""Email one-time codes: an 8-character code of letters and digits (e.g. `K7PX3M9Q`) sent by email.

    POST /api/auth/otp/send/            {email, purpose}          → 204, emails a code
    POST /api/auth/otp/verify/          {email, otp}             → 200 {verified: true}   (purpose verify_email)
    POST /api/auth/otp/reset-password/  {email, otp, password}   → 204, new password      (purpose password_reset)

`send` always answers 204 so it never reveals whether an account exists; a password-reset code is only
emailed to an active account. Codes live `EMAIL_OTP_MINUTES` (10), are single use, die after 5 wrong
guesses, and a new one can be requested every 60 s.
"""

from django.conf import settings
from django.db import transaction
from django.utils import timezone
from drf_spectacular.utils import extend_schema
from rest_framework import serializers, status
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from core.models import audit

from . import emails, services
from .models import OTP_LENGTH, EmailOTP, User
from .serializers import NewPasswordField

PURPOSE_LABEL = {EmailOTP.Purpose.VERIFY_EMAIL: "تأیید ایمیل", EmailOTP.Purpose.PASSWORD_RESET: "بازیابی رمز عبور"}


class SendOTPSerializer(serializers.Serializer):
    email = serializers.EmailField()
    purpose = serializers.ChoiceField(choices=EmailOTP.Purpose.choices, default=EmailOTP.Purpose.VERIFY_EMAIL)


class EmailCodeSerializer(serializers.Serializer):
    email = serializers.EmailField()
    otp = serializers.RegexField(rf"^\s*[A-Za-z0-9]{{{OTP_LENGTH}}}\s*$", error_messages={"invalid": "The code is 8 letters and digits."})


class ResetWithEmailCodeSerializer(EmailCodeSerializer):
    password = NewPasswordField()


class VerifiedSerializer(serializers.Serializer):
    verified = serializers.BooleanField()


class EmailOTPView(APIView):
    """Base for the code endpoints: anonymous, rate limited, bound to one `purpose`."""

    permission_classes = [AllowAny]
    authentication_classes = []
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "auth"
    purpose: str = ""

    def consume(self, email: str, code: str) -> None:
        """Checks the latest live code for `email`; raises `invalid_code` when it's wrong, used or expired."""
        with transaction.atomic():  # the failed attempt is counted before the error is raised
            otp = EmailOTP.objects.select_for_update().live(email, self.purpose).first()
            ok = otp is not None and otp.check_code(code)
        if not ok:
            raise ValidationError({"otp": "The code is wrong or has expired."}, code="invalid_code")


class SendEmailOTPView(EmailOTPView):
    @extend_schema(request=SendOTPSerializer, responses={204: None})
    def post(self, request):
        s = SendOTPSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        email, purpose = s.validated_data["email"].lower(), s.validated_data["purpose"]
        if purpose == EmailOTP.Purpose.PASSWORD_RESET:
            user = User.objects.filter(email=email, is_active=True).first()
            if user is None or not user.has_usable_password():
                return Response(status=status.HTTP_204_NO_CONTENT)
        last = EmailOTP.objects.live(email, purpose).first()
        if last is None or timezone.now() - last.created_at >= EmailOTP.RESEND_AFTER:
            with transaction.atomic():  # a failed send leaves the previous code working
                _, code = EmailOTP.issue(email, purpose)
                emails.send_otp(email, code, PURPOSE_LABEL[purpose], settings.EMAIL_OTP_MINUTES)
        return Response(status=status.HTTP_204_NO_CONTENT)


class VerifyEmailOTPView(EmailOTPView):
    purpose = EmailOTP.Purpose.VERIFY_EMAIL

    @extend_schema(request=EmailCodeSerializer, responses=VerifiedSerializer)
    def post(self, request):
        s = EmailCodeSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        self.consume(s.validated_data["email"], s.validated_data["otp"])
        return Response({"verified": True})


class ResetPasswordWithOTPView(EmailOTPView):
    purpose = EmailOTP.Purpose.PASSWORD_RESET

    @extend_schema(request=ResetWithEmailCodeSerializer, responses={204: None})
    def post(self, request):
        s = ResetWithEmailCodeSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        email = s.validated_data["email"].lower()
        self.consume(email, s.validated_data["otp"])
        user = User.objects.filter(email=email, is_active=True).first()
        if user is None:
            raise ValidationError({"otp": "The code is wrong or has expired."}, code="invalid_code")
        services.apply_new_password(user, s.validated_data["password"])
        audit(user, "password.reset", user, via="email_code")
        return Response(status=status.HTTP_204_NO_CONTENT)
