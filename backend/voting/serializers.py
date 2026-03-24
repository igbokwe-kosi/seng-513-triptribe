from rest_framework import serializers
from .models import Poll, Vote


class PollSerializer(serializers.ModelSerializer):
    yes_count = serializers.ReadOnlyField()
    no_count = serializers.ReadOnlyField()

    class Meta:
        model = Poll
        fields = "__all__"
        read_only_fields = ["trip"]


class VoteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Vote
        fields = "__all__"
        read_only_fields = ["poll"]