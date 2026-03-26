from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.contrib.auth.models import User
from .models import FriendRequest
import json


@csrf_exempt
def send_friend_request(request):
    if request.method == "POST":
        data = json.loads(request.body)

        sender = User.objects.get(id=data["sender"])
        receiver = User.objects.get(id=data["receiver"])

        FriendRequest.objects.create(sender=sender, receiver=receiver)

        return JsonResponse({"message": "Friend request sent"})


@csrf_exempt
def respond_friend_request(request):
    if request.method == "POST":
        data = json.loads(request.body)

        fr = FriendRequest.objects.get(id=data["request_id"])

        if data["action"] == "accept":
            fr.status = "accepted"
        elif data["action"] == "reject":
            fr.status = "rejected"

        fr.save()

        return JsonResponse({"message": "Request updated"})