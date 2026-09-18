from django.urls import path
from . import views

urlpatterns = [
    path("auth/login/", views.LoginAPIView.as_view(), name="login_view"),
    path("auth/token/refresh/", views.TokenRefreshAPIView.as_view(), name="token_refresh_view"),
    path("auth/password-reset/", views.ForgetPasswordAPIView.as_view(), name="forget_password"),
]