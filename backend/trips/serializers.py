from rest_framework import serializers
from .models import Trip, Flight, Activity, Accommodation, Rental, Country, Location, MapPin
from django.utils import timezone  

class TripSerializer(serializers.ModelSerializer):
    class Meta:
        model = Trip
        fields = "__all__"

    def validate(self, data):
        from datetime import timedelta
        start_date = data.get("start_date")
        end_date = data.get("end_date")

        if start_date and start_date.date() < (timezone.now().date() - timedelta(days=1)):
            raise serializers.ValidationError("start_date cannot be in the past.")

        if start_date and end_date and end_date < start_date:
            raise serializers.ValidationError("end_date must be after start_date.")

        if end_date and end_date.date() < (timezone.now().date() - timedelta(days=1)):
            raise serializers.ValidationError("end_date cannot be in the past.")

        return data


class FlightSerializer(serializers.ModelSerializer):
    class Meta:
        model = Flight
        fields = "__all__"
        read_only_fields = ["trip"]

    def validate(self, data):
        trip = self.context.get("trip")
        date = data.get("date")

        from django.utils import timezone

        # prevent past flights
        if date and date < timezone.now():
            raise serializers.ValidationError(
                "Flight date cannot be in the past."
            )

        if trip and date:
            trip_start = trip.start_date
            trip_end = trip.end_date

            # timezone handling
            if timezone.is_naive(date) and timezone.is_aware(trip_start):
                date = timezone.make_aware(date)
            elif timezone.is_aware(date) and timezone.is_naive(trip_start):
                date = timezone.make_naive(date)

            if date < trip_start or date > trip_end:
                raise serializers.ValidationError(
                    "Flight must be within trip dates."
                )

        return data
    

class ActivitySerializer(serializers.ModelSerializer):
    class Meta:
        model = Activity
        fields = "__all__"
        read_only_fields = ["trip"]

    def validate(self, data):
        trip = self.context.get("trip")
        activity_date = data.get("date")
        start_time = data.get("start_time")
        end_time = data.get("end_time")

        if activity_date and activity_date < timezone.now():
            raise serializers.ValidationError("Activity date cannot be in the past.")

        if trip and activity_date:
            trip_start = trip.start_date
            trip_end = trip.end_date

            if timezone.is_naive(activity_date) and timezone.is_aware(trip_start):
                activity_date = timezone.make_aware(activity_date)
            elif timezone.is_aware(activity_date) and timezone.is_naive(trip_start):
                activity_date = timezone.make_naive(activity_date)

            if activity_date < trip_start or activity_date > trip_end:
                raise serializers.ValidationError(
                    "Activity date must be within the trip dates."
                )
   
            if start_time and end_time:
                conflicting = Activity.objects.filter(
                    trip=trip,
                    date=data.get("date"),
                    start_time__lt=end_time,
                    end_time__gt=start_time,
                )
                
                instance = self.instance
                if instance:
                    conflicting = conflicting.exclude(id=instance.id)

                if conflicting.exists():
                    raise serializers.ValidationError(
                        "This activity overlaps with an existing activity on the same day."
                    )

        if start_time and end_time and end_time <= start_time:
            raise serializers.ValidationError(
                "end_time must be after start_time."
            )

        return data
    
class AccommodationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Accommodation
        fields = "__all__"
        read_only_fields = ["trip"]

    def validate(self, data):
        trip = self.context.get("trip")
        check_in = data.get("check_in")
        check_out = data.get("check_out")

        if not check_in or not check_out:
            raise serializers.ValidationError(
                "Both check-in and check-out are required."
            )

        # check-in cannot be in the past
        if check_in < timezone.now():
            raise serializers.ValidationError(
                "Check-in cannot be in the past."
            )
        
        if check_out <= check_in:
            raise serializers.ValidationError(
                "Check-out must be after check-in."
            )

        if trip:
            trip_start = trip.start_date
            trip_end = trip.end_date

            if timezone.is_naive(check_in) and timezone.is_aware(trip_start):
                check_in = timezone.make_aware(check_in)
            elif timezone.is_aware(check_in) and timezone.is_naive(trip_start):
                check_in = timezone.make_naive(check_in)

            if timezone.is_naive(check_out) and timezone.is_aware(trip_start):
                check_out = timezone.make_aware(check_out)
            elif timezone.is_aware(check_out) and timezone.is_naive(trip_start):
                check_out = timezone.make_naive(check_out)


            if check_in < trip_start:
                raise serializers.ValidationError(
                    "Check-in must be after trip start date."
                )

            if check_out > trip_end:
                raise serializers.ValidationError(
                    "Check-out must be before trip end date."
                )

        return data
    
class RentalSerializer(serializers.ModelSerializer):
    class Meta:
        model = Rental
        fields = "__all__"
        read_only_fields = ["trip"]

    def validate(self, data):
        trip = self.context.get("trip")
        pickup_date = data.get("pickup_date")
        return_date = data.get("return_date")

        if trip and pickup_date and return_date:
            trip_start = trip.start_date
            trip_end = trip.end_date

            if timezone.is_naive(pickup_date) and timezone.is_aware(trip_start):
                pickup_date = timezone.make_aware(pickup_date)
            elif timezone.is_aware(pickup_date) and timezone.is_naive(trip_start):
                pickup_date = timezone.make_naive(pickup_date)

            if timezone.is_naive(return_date) and timezone.is_aware(trip_start):
                return_date = timezone.make_aware(return_date)
            elif timezone.is_aware(return_date) and timezone.is_naive(trip_start):
                return_date = timezone.make_naive(return_date)


            if pickup_date.date() < trip_start.date() or return_date.date() > trip_end.date():
                raise serializers.ValidationError(
                    "Pickup and return times must be within trip dates."
                )
            
        if pickup_date and return_date and return_date <= pickup_date:
            raise serializers.ValidationError(
                "Return time must be after pickup time."
            )

        return data
    

class CountrySerializer(serializers.ModelSerializer):
    class Meta:
        model = Country
        fields = "__all__"


class LocationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Location
        fields = "__all__"


class MapPinSerializer(serializers.ModelSerializer):
    class Meta:
        model = MapPin
        fields = "__all__"
        read_only_fields = ["trip"]