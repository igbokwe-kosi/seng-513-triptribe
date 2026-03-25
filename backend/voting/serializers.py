from rest_framework import serializers
from .models import Poll, Vote


class PollSerializer(serializers.ModelSerializer):
    yes_count = serializers.ReadOnlyField()
    no_count = serializers.ReadOnlyField()

    class Meta:
        model = Poll
        fields = "__all__"
        read_only_fields = ["trip"]

    def validate(self, data):
        start_time = data.get("start_time")
        end_time = data.get("end_time")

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