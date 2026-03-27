from rest_framework import serializers
from .models import Trip, Activity
from django.utils import timezone


class TripSerializer(serializers.ModelSerializer):
    class Meta:
        model = Trip
        fields = "__all__"

    def validate(self, data):
        start_date = data.get("start_date")
        end_date = data.get("end_date")

        if start_date and start_date < timezone.now():
            raise serializers.ValidationError("start_date cannot be in the past.")

        if start_date and end_date and end_date <= start_date:
            raise serializers.ValidationError("end_date must be after start_date.")

        if end_date and end_date < timezone.now():
            raise serializers.ValidationError("end_date cannot be in the past.")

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