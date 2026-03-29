from django.test import TestCase
from django.contrib.auth.models import User
from rest_framework.test import APIClient
from rest_framework import status
from .models import Trip, Accommodation, Rental, Flight, Country, Location
from groups.models import Group
from rest_framework_simplejwt.tokens import RefreshToken
from django.utils import timezone
from datetime import timedelta

class FlightTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(username="testuser", password="pass")
        refresh = RefreshToken.for_user(self.user)
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}')

        self.group = Group.objects.create(name="Test Group", leader=self.user)
        self.group.members.add(self.user)

        self.now = timezone.now()
        self.trip = Trip.objects.create(
            name="Test Trip",
            group=self.group,
            location="Paris",
            start_date=self.now,
            end_date=self.now + timedelta(days=7)
        )

        self.flight = Flight.objects.create(
            trip=self.trip,
            date=self.now + timedelta(days=1),
            departing=True,
            flight_number='AC123',
            carrier='Air Canada'
        )

    def test_get_flights(self):
        response = self.client.get(f"/api/trips/{self.trip.id}/flights/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)

    def test_create_flight_success(self):
        response = self.client.post(
            f"/api/trips/{self.trip.id}/flights/",
            {
                "date": (self.now + timedelta(days=6)).isoformat(),
                "departing": False,
                "flight_number": "AC456",
                "carrier": "Air Canada"
            },
            format='json'
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

    def test_create_flight_missing_fields_fails(self):
        response = self.client.post(
            f"/api/trips/{self.trip.id}/flights/",
            {
                "departing": True,
            },
            format='json'
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_update_flight(self):
        response = self.client.put(
            f"/api/trips/{self.trip.id}/flights/{self.flight.id}/",
            {
                "date": (self.now + timedelta(days=1)),
                "departing": True,
                "flight_number": "AC999",
                "carrier": "Air Canada"
            },
            format='json'
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["flight_number"], "AC999")

    def test_delete_flight(self):
        response = self.client.delete(
            f"/api/trips/{self.trip.id}/flights/{self.flight.id}/"
        )
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)

    def test_get_flight_not_found(self):
        response = self.client.get(f"/api/trips/{self.trip.id}/flights/99999/")
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_trip_not_found(self):
        response = self.client.get("/api/trips/99999/flights/")
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)


class AccomodationTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(username="testuser", password="pass")
        refresh = RefreshToken.for_user(self.user)
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}')

        self.group = Group.objects.create(name="Test Group", leader=self.user)
        self.group.members.add(self.user)

        self.now = timezone.now()
        self.trip = Trip.objects.create(
            name="Test Trip",
            group=self.group,
            location="Paris",
            start_date=self.now,
            end_date=self.now + timedelta(days=7)
        )

        self.accommodation = Accommodation.objects.create(
            trip=self.trip,
            name="Hotel Test",
            address="123 Test St",
            check_in=self.now + timedelta(days=1),
            check_out=self.now + timedelta(days=5)
        )

    def test_get_accommodations(self):
        response = self.client.get(f"/api/trips/{self.trip.id}/accommodations/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)

    def test_create_accommodation_success(self):
        response = self.client.post(
            f"/api/trips/{self.trip.id}/accommodations/",
            {
                "name": "Airbnb",
                "address": "456 Test Ave",
                "check_in": (self.now + timedelta(days=1)).isoformat(),
                "check_out": (self.now + timedelta(days=6)).isoformat(),
            },
            format='json'
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

    def test_create_accommodation_outside_trip_dates_fails(self):
        response = self.client.post(
            f"/api/trips/{self.trip.id}/accommodations/",
            {
                "name": "Late Hotel",
                "address": "789 Test Rd",
                "check_in": (self.now + timedelta(days=1)).isoformat(),
                "check_out": (self.now + timedelta(days=10)).isoformat(),
            },
            format='json'
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_create_accommodation_checkout_before_checkin_fails(self):
        response = self.client.post(
            f"/api/trips/{self.trip.id}/accommodations/",
            {
                "name": "Bad Hotel",
                "address": "000 Test Blvd",
                "check_in": (self.now + timedelta(days=4)).isoformat(),
                "check_out": (self.now + timedelta(days=2)).isoformat(),
            },
            format='json'
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_delete_accommodation(self):
        response = self.client.delete(
            f"/api/trips/{self.trip.id}/accommodations/{self.accommodation.id}/"
        )
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)

    def test_get_accommodation_not_found(self):
        response = self.client.get(f"/api/trips/{self.trip.id}/accommodations/99999/")
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)


class RentalTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(username="testuser2", password="pass")
        refresh = RefreshToken.for_user(self.user)
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}')

        self.group = Group.objects.create(name="Test Group 2", leader=self.user)
        self.group.members.add(self.user)

        self.now = timezone.now()
        self.trip = Trip.objects.create(
            name="Test Trip 2",
            group=self.group,
            location="Rome",
            start_date=self.now,
            end_date=self.now + timedelta(days=7)
        )

        self.rental = Rental.objects.create(
            trip=self.trip,
            type="car",
            company="Hertz",
            pickup_date=self.now + timedelta(days=1),
            return_date=self.now + timedelta(days=5),
            pickup_location="Rome Airport"
        )

    def test_get_rentals(self):
        response = self.client.get(f"/api/trips/{self.trip.id}/rentals/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)

    def test_create_rental_success(self):
        response = self.client.post(
            f"/api/trips/{self.trip.id}/rentals/",
            {
                "type": "bike",
                "company": "BikeCo",
                "pickup_date": (self.now + timedelta(days=1)).isoformat(),
                "return_date": (self.now + timedelta(days=4)).isoformat(),
                "pickup_location": "City Center"
            },
            format='json'
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

    def test_create_rental_outside_trip_dates_fails(self):
        response = self.client.post(
            f"/api/trips/{self.trip.id}/rentals/",
            {
                "type": "car",
                "company": "Avis",
                "pickup_date": (self.now + timedelta(days=1)).isoformat(),
                "return_date": (self.now + timedelta(days=10)).isoformat(),
                "pickup_location": "Airport"
            },
            format='json'
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_create_rental_return_before_pickup_fails(self):
        response = self.client.post(
            f"/api/trips/{self.trip.id}/rentals/",
            {
                "type": "car",
                "company": "Budget",
                "pickup_date": (self.now + timedelta(days=4)).isoformat(),
                "return_date": (self.now + timedelta(days=2)).isoformat(),
                "pickup_location": "Airport"
            },
            format='json'
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_delete_rental(self):
        response = self.client.delete(
            f"/api/trips/{self.trip.id}/rentals/{self.rental.id}/"
        )
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)

    def test_get_rental_not_found(self):
        response = self.client.get(f"/api/trips/{self.trip.id}/rentals/99999/")
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

class CountryTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(username="countryuser", password="pass")
        refresh = RefreshToken.for_user(self.user)
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}')

        self.country = Country.objects.create(
            name="Canada",
            code="CAN",
            safety_info_sources="Government of Canada",
            safety_info_locations="Major cities",
            safety_info_precautions="Standard travel precautions"
        )

    def test_get_all_countries(self):
        response = self.client.get("/api/trips/countries/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)

    def test_get_country_by_name(self):
        response = self.client.get("/api/trips/countries/?name=Canada")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)

    def test_get_country_by_name_partial(self):
        response = self.client.get("/api/trips/countries/?name=can")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)

    def test_get_country_detail(self):
        response = self.client.get("/api/trips/countries/CAN/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["name"], "Canada")

    def test_get_country_not_found(self):
        response = self.client.get("/api/trips/countries/ZZZ/")
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)


class LocationTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(username="locationuser", password="pass")
        refresh = RefreshToken.for_user(self.user)
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}')

        self.country = Country.objects.create(
            name="Canada",
            code="CAN",
            safety_info_sources="Government of Canada",
            safety_info_locations="Major cities",
            safety_info_precautions="Standard travel precautions"
        )

        self.location = Location.objects.create(
            name="Banff",
            country_code=self.country,
            description="Beautiful mountain town",
            activities="Hiking, skiing",
            reason_to_visit="Stunning scenery",
            slug="banff-canada"
        )

    def test_get_all_locations(self):
        response = self.client.get("/api/trips/locations/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)

    def test_get_locations_by_country(self):
        response = self.client.get("/api/trips/locations/?country=CAN")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)

    def test_get_location_by_slug(self):
        response = self.client.get("/api/trips/locations/banff-canada/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["name"], "Banff")

    def test_get_location_not_found(self):
        response = self.client.get("/api/trips/locations/nonexistent-slug/")
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_get_locations_by_invalid_country(self):
        response = self.client.get("/api/trips/locations/?country=ZZZ")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 0)