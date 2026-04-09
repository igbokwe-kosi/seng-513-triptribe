from django.urls import path
from .views import (register, login, refresh_token, get_profile, update_profile, 
                    change_password, delete_account, search_users,
                    send_friend_request, respond_friend_request,
                    list_friends, pending_requests, sent_requests, unfriend, 
                    contact_email, forgot_password)

urlpatterns = [
    path("auth/register/", register),
    path("auth/login/", login),
    path("auth/refresh/", refresh_token),
    path("auth/profile/", get_profile),
    path("auth/profile/update/", update_profile),
    path("auth/change-password/", change_password),
    path("auth/delete-account/", delete_account),
    path("auth/forgot-password/", forgot_password),
    path("users/search/", search_users),
    path("users/friends/", list_friends),
    path("users/friends/send/", send_friend_request),
    path("users/friends/respond/", respond_friend_request),
    path("users/friends/pending/", pending_requests),
    path("users/friends/sent/", sent_requests),
    path("users/friends/<int:user_id>/", unfriend),
    path("users/contact/", contact_email),
]