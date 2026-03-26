from django.urls import path
from .views import register, login, refresh_token, get_profile, update_profile

urlpatterns = [
    path("auth/register/", register),
    path("auth/login/", login),
    path("auth/refresh/", refresh_token),
    path("auth/profile/", get_profile),
    path("auth/profile/update/", update_profile),
]