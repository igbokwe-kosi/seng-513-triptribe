from django.urls import path
from .views import trip_polls

urlpatterns = [
    path("trips/<int:trip_id>/polls/", trip_polls),
]