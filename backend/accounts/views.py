import secrets
import string
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from django.core.mail import send_mail
from django.conf import settings
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny , IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from .serializers import (
    CoachLoginSerializer,
    CoachForgotPasswordSerializer
)

#APIview login
class CoachLoginView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):

        serializer = CoachLoginSerializer(
            data=request.data
        )

        serializer.is_valid(
            raise_exception=True
        )

        username = serializer.validated_data["username"]
        password = serializer.validated_data["password"]

        remember_me = serializer.validated_data.get(
            "remember_me",
            False
        )

        # username & password
        user = authenticate(
            username=username,
            password=password
        )

        if user is None:

            return Response(
                {
                    "message": "نام کاربری یا رمز عبور اشتباه است."
                },
                status=status.HTTP_401_UNAUTHORIZED
            )

        if not user.is_active:

            return Response(
                {
                    "message": "حساب شما غیرفعال است."
                },
                status=status.HTTP_403_FORBIDDEN
            )

        # Coach
        is_coach = user.groups.filter(
            name="Coach"
        ).exists()

        if not is_coach:

            return Response(
                {
                    "message": "این حساب دسترسی مربی ندارد."
                },
                status=status.HTTP_403_FORBIDDEN
            )

        # JWT
        refresh = RefreshToken.for_user(user)
        access = refresh.access_token

        # Response
        response = Response(
            {
                "message": "ورود با موفقیت انجام شد.",

                "user": {
                    "id": user.id,
                    "username": user.username,
                    "email": user.email
                }
            },
            status=status.HTTP_200_OK
        )

        # Access Token Cookie
        response.set_cookie(
            key="access_token",
            value=str(access),
            httponly=True,
            secure=False,
            samesite="Lax",
            max_age=60 * 15
        )

        # Refresh Token Cookie
        if remember_me:

            response.set_cookie(
                key="refresh_token",
                value=str(refresh),
                httponly=True,
                secure=False,
                samesite="Lax",
                max_age=60 * 60 * 24 * 30
            )

        else:

            response.set_cookie(
                key="refresh_token",
                value=str(refresh),
                httponly=True,
                secure=False,
                samesite="Lax"
            )

        return response

class CoachDashboardView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        user = request.user

        is_coach = user.groups.filter(
            name="Coach"
        ).exists()

        if not is_coach:

            return Response(
                {
                    "message": "شما دسترسی مربی ندارید."
                },
                status=status.HTTP_403_FORBIDDEN
            )

        return Response(
            {
                "message": "به پنل مربی خوش آمدید.",

                "coach": {
                    "id": user.id,
                    "username": user.username,
                    "email": user.email
                }
            },
            status=status.HTTP_200_OK
        )


class CoachForgotPasswordView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):

        serializer = CoachForgotPasswordSerializer(
            data=request.data
        )

        serializer.is_valid(
            raise_exception=True
        )

        username = serializer.validated_data.get("username")
        email = serializer.validated_data.get("email")

        try:

            if username:
                user = User.objects.get(
                    username=username
                )

            else:
                user = User.objects.get(
                    email=email
                )

        except User.DoesNotExist:

            return Response(
                {
                    "message":
                    "نام کاربری یا ایمیل صحیح نیست."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # Coach
        is_coach = user.groups.filter(
            name="Coach"
        ).exists()

        if not is_coach:

            return Response(
                {
                    "message":
                    "این حساب مربوط به مربی نیست."
                },
                status=status.HTTP_403_FORBIDDEN
            )

        characters = (
            string.ascii_letters
            + string.digits
            + "!@#$%"
        )

        new_password = "".join(
            secrets.choice(characters)
            for _ in range(12)
        )

        # Hash
        user.set_password(new_password)
        user.save()

        send_mail(
            subject="رمز عبور جدید حساب مربی",

            message=(
                f"سلام {user.username}\n\n"
                f"رمز عبور جدید شما:\n\n"
                f"{new_password}\n\n"
                f"لطفاً پس از ورود، رمز عبور خود را تغییر دهید."
            ),

            from_email=settings.DEFAULT_FROM_EMAIL,

            recipient_list=[
                user.email
            ],

            fail_silently=False
        )

        return Response(
            {
                "message":
                "رمز عبور جدید به ایمیل شما ارسال شد."
            },
            status=status.HTTP_200_OK
        )

#logout
class CoachLogoutView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):

        response = Response(
            {
                "message": "با موفقیت خارج شدید."
            },
            status=status.HTTP_200_OK
        )

        # Access Token
        response.delete_cookie(
            "access_token"
        )

        # Refresh Token
        response.delete_cookie(
            "refresh_token"
        )

        return response