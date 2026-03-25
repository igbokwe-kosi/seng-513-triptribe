from rest_framework import serializers
from .models import Trip, Activity

class TripSerializer(serializers.ModelSerializer):
    class Meta:
        model = Trip
        fields = "__all__"

    def validate(self, data):
        start_date = data.get("start_date")
        end_date = data.get("end_date")

        if start_date and end_date and end_date <= start_date:
            raise serializers.ValidationError(
                "end_date must be after start_date."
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

        if trip and activity_date:
            if activity_date < trip.start_date or activity_date > trip.end_date:
                raise serializers.ValidationError(
                    "Activity date must be within the trip dates."
                )

        return data