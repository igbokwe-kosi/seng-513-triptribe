from django.urls import path
from .views import get_trips, get_trip, trip_activities, trip_activity_detail, trip_accommodations, trip_accommodation_detail

urlpatterns = [
    path("", get_trips),
    path("<int:trip_id>/", get_trip),
    path("<int:trip_id>/activities/", trip_activities),
    path("<int:trip_id>/activities/<int:activity_id>/", trip_activity_detail),
    path("<int:trip_id>/accommodations/", trip_accommodations),
    path("<int:trip_id>/accommodations/<int:accommodation_id>/", trip_accommodation_detail),
]