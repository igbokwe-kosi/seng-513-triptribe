from django.urls import path
from .views import trip_polls, poll_votes

urlpatterns = [
    path("trips/<int:trip_id>/polls/", trip_polls),
    path("polls/<int:poll_id>/votes/", poll_votes),
]