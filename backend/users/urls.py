from django.urls import path
from .views import register, login, refresh_token

urlpatterns = [
    path("auth/register/", register),
    path("auth/login/", login),
    path("auth/refresh/", refresh_token),
]