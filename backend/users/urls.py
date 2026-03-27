from django.urls import path
from . import views

from .views import register, login, refresh_token, get_profile, update_profile, change_password, delete_account

urlpatterns = [
    path("auth/register/", register),
    path("auth/login/", login),
    path("auth/refresh/", refresh_token),
    path("auth/profile/", get_profile),
    path("auth/profile/update/", update_profile),
    path("auth/change-password/", change_password),
    path("auth/delete-account/", delete_account),
    path("friends/send/", views.send_friend_request),
    path("friends/respond/", views.respond_friend_request),
]