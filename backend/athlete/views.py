from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from .serializers import AthleteRegisterSerializer


class AthleteRegisterView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):
        serializer = AthleteRegisterSerializer(
            data=request.data
        )

        serializer.is_valid(raise_exception=True)
        athlete = serializer.save()

        return Response(
            {
                "message": "Registration successful.",
                "athlete": {
                    "id": athlete.id,
                    "username": athlete.username,
                    "email": athlete.email,
                    "phone_number": athlete.phone_number,
                }
            },
            status=status.HTTP_201_CREATED
        )