from django.urls import path
from .views import get_trips, get_trip

urlpatterns = [
    path("", get_trips),
    path("<int:trip_id>/", get_trip),
]