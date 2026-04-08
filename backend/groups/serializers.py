from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Group

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "username"]  # or ["id", "first_name", "last_name"]

class GroupSerializer(serializers.ModelSerializer):
    leader = UserSerializer(read_only=True)
    members = UserSerializer(many=True, required=False)  # nested members

    class Meta:
        model = Group
        fields = "__all__"
        read_only_fields = ["leader"]