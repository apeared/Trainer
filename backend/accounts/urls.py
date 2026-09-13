from django.urls import path

from . import views

#urls 
urlpatterns = [

    path(
        "coach/login/",
        views.CoachLoginView.as_view(),
        name="coach-login"
    ),

    path(
        "coach/dashboard/",
        views.CoachDashboardView.as_view(),
        name="coach-dashboard"
    ),
    path(
          
        "coach/forgot-password/",
       views.CoachForgotPasswordView.as_view(),
        name="coach-forgot-password"
    ),

    

]