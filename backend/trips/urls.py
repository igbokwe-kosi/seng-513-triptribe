from django.urls import path
from .views import get_trips, get_trip, trip_activities, trip_activity_detail

urlpatterns = [
    path("", get_trips),
    path("<int:trip_id>/", get_trip),
    path("<int:trip_id>/activities/", trip_activities),
    path("<int:trip_id>/activities/<int:activity_id>/", trip_activity_detail),
]