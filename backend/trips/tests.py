from django.test import TestCase
from django.contrib.auth.models import User
from rest_framework.test import APIClient
from rest_framework import status
from .models import Trip, Accommodation
from groups.models import Group
from rest_framework_simplejwt.tokens import RefreshToken
from django.utils import timezone
from datetime import timedelta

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