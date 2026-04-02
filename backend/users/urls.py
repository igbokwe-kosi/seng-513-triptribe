from django.urls import path
from .views import register, login, refresh_token, get_profile, sent_requests, update_profile, change_password, delete_account, search_users, list_friends, pending_requests

urlpatterns = [
    path("auth/register/", register),
    path("auth/login/", login),
    path("auth/refresh/", refresh_token),
    path("auth/profile/", get_profile),
    path("auth/profile/update/", update_profile),
    path("auth/change-password/", change_password),
    path("auth/delete-account/", delete_account),
    path("users/search/", search_users),
    path("users/friends/", list_friends),
    path("users/pending-requests/", pending_requests),
    path("sent-requests/", sent_requests),
]