from django.urls import path
from .views import trip_polls, poll_votes, poll_detail, poll_decide, poll_delete

urlpatterns = [
    path("trips/<int:trip_id>/polls/", trip_polls),
    path("trips/<int:trip_id>/polls/<int:poll_id>/decide/", poll_decide),  
    path("trips/<int:trip_id>/polls/<int:poll_id>/delete/", poll_delete),
    path("polls/<int:poll_id>/", poll_detail),
    path("polls/<int:poll_id>/votes/", poll_votes),
]