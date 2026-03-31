from django.urls import path
from .views import (get_trips, get_trip,
                    trip_activities, trip_activity_detail,
                    trip_accommodations, trip_accommodation_detail,
                    trip_rentals, trip_rental_detail,
                    trip_flights, trip_flight_detail,
                    countries, country_detail,
                    locations, location_detail,
                    trip_invite_code, join_trip,
)

urlpatterns = [
    path("", get_trips),
    path("join/", join_trip),  
    path("<int:trip_id>/", get_trip),
    path("<int:trip_id>/activities/", trip_activities),
    path("<int:trip_id>/activities/<int:activity_id>/", trip_activity_detail),
    path("<int:trip_id>/accommodations/", trip_accommodations),
    path("<int:trip_id>/accommodations/<int:accommodation_id>/", trip_accommodation_detail),
    path("<int:trip_id>/rentals/", trip_rentals),
    path("<int:trip_id>/rentals/<int:rental_id>/", trip_rental_detail),
    path("<int:trip_id>/flights/", trip_flights),
    path("<int:trip_id>/flights/<int:flight_id>/", trip_flight_detail),
    path("countries/", countries),
    path("countries/<str:code>/", country_detail),
    path("locations/", locations),
    path("locations/<slug:slug>/", location_detail),
    path("<int:trip_id>/invite-code/", trip_invite_code),
]