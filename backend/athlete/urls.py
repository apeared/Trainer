from django.urls import path

from . import  views 


urlpatterns = [
    path(
        "register/",
        views .AthleteRegisterView.as_view(),
        name="athlete-register"
    ),
]