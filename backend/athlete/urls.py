from django.urls import path
from .views import LoginAPIView, TokenRefreshAPIView, ForgetPasswordAPIView

urlpatterns = [
    path("auth/login/", LoginAPIView.as_view(), name="login_view"),
    path("auth/token/refresh/", TokenRefreshAPIView.as_view(), name="token_refresh_view"),
    path("auth/password-reset/", ForgetPasswordAPIView.as_view(), name="forget_password"),
]