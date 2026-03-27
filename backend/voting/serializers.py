from rest_framework import serializers
from .models import Poll, Vote
from django.utils import timezone


class PollSerializer(serializers.ModelSerializer):
    yes_count = serializers.ReadOnlyField()
    no_count = serializers.ReadOnlyField()

    class Meta:
        model = Poll
        fields = "__all__"
        read_only_fields = ["trip"]

    def validate(self, data):
        trip = self.context.get("trip")
        poll_date = data.get("date")
        start_time = data.get("start_time")
        end_time = data.get("end_time")

        # poll date can't be in the past
        if poll_date and poll_date < timezone.now().date():
            raise serializers.ValidationError("Poll date cannot be in the past.")

        # poll date must be within trip dates
        if trip and poll_date:
            if poll_date < trip.start_date.date() or poll_date > trip.end_date.date():
                raise serializers.ValidationError(
                    "Poll date must be within the trip dates."
                )

        if start_time and end_time and end_time <= start_time:
            raise serializers.ValidationError(
                "end_time must be after start_time."
            )

        return data


class VoteSerializer(serializers.ModelSerializer):
    choice_label = serializers.SerializerMethodField()
    username = serializers.CharField(source="user.username", read_only=True)

    class Meta:
        model = Vote
        fields = "__all__"
        read_only_fields = ["poll"]

    def get_choice_label(self, obj):
        return "Yes" if obj.choice else "No"

    def validate(self, data):
        poll = self.context.get("poll")

        # can't vote on a closed poll
        if poll and poll.status != "open":
            raise serializers.ValidationError(
                f"This poll is already {poll.status} and cannot be voted on."
            )

        return data