from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework_simplejwt.views import TokenRefreshView

from .serializers import AthleteTokenObtainPairSerializer
# Create your views here.

class LoginAPIView(TokenObtainPairView):
    serializer_class = AthleteTokenObtainPairSerializer


class TokenRefreshAPIView(TokenRefreshView):
    pass
class ForgetPasswordAPIView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        username = request.data.get("username")
        email = request.data.get("email")

        if not username and not email:
            return Response(
                {"error": "Username or email is required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Your password-reset logic here

        return Response(
            {"message": "If an account exists, a reset link has been sent."},
            status=status.HTTP_200_OK
        )