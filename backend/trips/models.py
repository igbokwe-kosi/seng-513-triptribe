from django.db import models
from groups.models import Group
import uuid
from django.contrib.auth.models import User


class Trip(models.Model):
    BACKGROUND_CHOICES = [
        ("city_escape", "City Escape"),
        ("tropical_getaway", "Tropical Getaway"),
        ("nature_adventure", "Nature & Adventure"),
        ("none", "None"),
    ]

    name = models.CharField(max_length=100)
    group = models.ForeignKey(Group, on_delete=models.CASCADE, null=True, blank=True, related_name="trips")
    location = models.CharField(max_length=100)
    description = models.TextField(blank=True, default='')
    start_date = models.DateTimeField()
    end_date = models.DateTimeField()
    invite_code = models.CharField(max_length=8, unique=True, blank=True)
    photo = models.URLField(blank=True)
    background = models.CharField(max_length=20, choices=BACKGROUND_CHOICES, default="none")

    def save(self, *args, **kwargs):
        if not self.invite_code:
            self.invite_code = uuid.uuid4().hex[:8].upper()
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class Flight(models.Model):
    trip = models.ForeignKey(Trip, on_delete=models.CASCADE, related_name="flights")
    date = models.DateTimeField()
    departing = models.BooleanField()
    flight_number = models.CharField(max_length=6)
    carrier = models.CharField(max_length=100)
    departure_location = models.CharField(max_length=255, blank=True, null=True)
    arrival_location = models.CharField(max_length=255, blank=True, null=True)

    def __str__(self):
        return self.flight_number


class Accommodation(models.Model):
    trip = models.ForeignKey(Trip, on_delete=models.CASCADE, related_name='accommodations')
    name = models.CharField(max_length=100)
    address = models.CharField(max_length=200, blank=True)
    check_in = models.DateTimeField()
    check_out = models.DateTimeField()

    def __str__(self):
        return self.name


class Rental(models.Model):
    trip = models.ForeignKey(Trip, on_delete=models.CASCADE, related_name='rentals')
    type = models.CharField(max_length=100)
    company = models.CharField(max_length=100)
    pickup_date = models.DateTimeField()
    return_date = models.DateTimeField()
    pickup_location = models.CharField(max_length=200)

    def __str__(self):
        return f"{self.type} rental from {self.company}"


class Activity(models.Model):
    trip = models.ForeignKey(Trip, on_delete=models.CASCADE, related_name="activities")
    name = models.CharField(max_length=100)
    desc = models.TextField()
    date = models.DateTimeField()
    start_time = models.TimeField(null=True, blank=True)
    end_time = models.TimeField(null=True, blank=True)

    def __str__(self):
        return self.name


class Country(models.Model):
    name = models.CharField(max_length=100)
    code = models.CharField(max_length=3, unique=True, primary_key=True)
    safety_info_sources = models.TextField()
    safety_info_locations = models.TextField()
    safety_info_precautions = models.TextField()

    def __str__(self):
        return self.name


class Location(models.Model):
    name = models.CharField(max_length=100, db_index=True)
    country_code = models.ForeignKey(Country, on_delete=models.CASCADE)
    description = models.TextField()
    activities = models.TextField()
    reason_to_visit = models.TextField()
    slug = models.SlugField(unique=True)

    def __str__(self):
        return self.name


class TripMembership(models.Model):
    ROLE_CHOICES = [
        ("leader", "Leader"),
        ("member", "Member"),
        ("viewer", "Viewer"),
    ]
    trip = models.ForeignKey(Trip, on_delete=models.CASCADE, related_name="memberships")
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="trip_memberships")
    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default="member")

    class Meta:
        unique_together = ('trip', 'user')

    def __str__(self):
        return f"{self.user.username} - {self.trip.name} ({self.role})"


class MapPin(models.Model):
    trip = models.ForeignKey(Trip, on_delete=models.CASCADE, related_name='map_pins')
    name = models.CharField(max_length=200)
    lat = models.FloatField()
    lng = models.FloatField()
    description = models.TextField(blank=True, default='')

    def __str__(self):
        return self.name


class Countdown(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="countdowns")
    title = models.CharField(max_length=100)
    description = models.TextField(blank=True, default='')
    target_date = models.DateTimeField()
    trip = models.ForeignKey(Trip, on_delete=models.SET_NULL, null=True, blank=True, related_name="countdowns")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.title} - {self.user.username}"