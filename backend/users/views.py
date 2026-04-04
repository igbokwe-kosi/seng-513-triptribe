from django.contrib.auth.models import User
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status
from rest_framework_simplejwt.tokens import RefreshToken
from django.db import models
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from .models import FriendRequest
from django.core.validators import validate_email
from django.core.exceptions import ValidationError


@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    username = request.data.get('username')
    password = request.data.get('password')
    confirm_password = request.data.get('confirm_password')
    email = request.data.get('email', '')
    name = request.data.get('name', '')

    try:
        validate_email(email)
    except ValidationError:
        return Response({"error": "Invalid email format"}, status=400)

    domain = email.split("@")[-1]
    if "." not in domain:
        return Response({"error": "Email must include a domain like .ca or .gov"}, status=400)
    
    if not username or not password:
        return Response({"error": "Username and password are required."}, status=status.HTTP_400_BAD_REQUEST)

    if '@' in username:
        return Response({"error": "Username cannot contain @."}, status=status.HTTP_400_BAD_REQUEST)

    if confirm_password and password != confirm_password:
        return Response({"error": "Passwords do not match."}, status=status.HTTP_400_BAD_REQUEST)

    if User.objects.filter(username=username).exists():
        return Response({"error": "Username already taken."}, status=status.HTTP_400_BAD_REQUEST)

    user = User.objects.create_user(username=username, password=password, email=email)
    if name:
        user.profile.name = name
        user.profile.save()

    refresh = RefreshToken.for_user(user)
    return Response({
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "name": user.profile.name,
        "access": str(refresh.access_token),
        "refresh": str(refresh),
    }, status=status.HTTP_201_CREATED)


@api_view(['POST'])
@permission_classes([AllowAny])
def login(request):
    from django.contrib.auth import authenticate
    identifier = request.data.get('username')
    password = request.data.get('password')

    if not identifier or not password:
        return Response({"error": "Username/email and password are required."}, status=status.HTTP_400_BAD_REQUEST)

    # If identifier contains @, treat it as email and find the username
    if '@' in identifier:
        user_obj = User.objects.filter(email=identifier).first()
        if not user_obj:
            return Response({"error": "Invalid credentials."}, status=status.HTTP_401_UNAUTHORIZED)
        identifier = user_obj.username

    user = authenticate(username=identifier, password=password)
    if not user:
        return Response({"error": "Invalid credentials."}, status=status.HTTP_401_UNAUTHORIZED)

    refresh = RefreshToken.for_user(user)
    return Response({
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "access": str(refresh.access_token),
        "refresh": str(refresh),
    })


@api_view(['POST'])
@permission_classes([AllowAny])
def refresh_token(request):
    from rest_framework_simplejwt.exceptions import TokenError
    token = request.data.get('refresh')

    if not token:
        return Response({"error": "Refresh token required."}, status=status.HTTP_400_BAD_REQUEST)

    try:
        refresh = RefreshToken(token)
        return Response({"access": str(refresh.access_token)})
    except TokenError:
        return Response({"error": "Invalid or expired refresh token."}, status=status.HTTP_401_UNAUTHORIZED)


@api_view(['GET'])
def get_profile(request):
    profile = request.user.profile
    return Response({
        "id": request.user.id,
        "username": request.user.username,
        "email": request.user.email,
        "name": profile.name,
        "location": profile.location,
        "profile_picture": profile.profile_picture,
    })


@api_view(['PUT'])
def update_profile(request):
    profile = request.user.profile
    profile.name = request.data.get('name', profile.name)
    profile.location = request.data.get('location', profile.location)
    profile.profile_picture = request.data.get('profile_picture', profile.profile_picture)
    profile.save()

    email = request.data.get('email')
    if email:
        request.user.email = email
        request.user.save()

    return Response({
        "id": request.user.id,
        "username": request.user.username,
        "email": request.user.email,
        "name": profile.name,
        "location": profile.location,
        "profile_picture": profile.profile_picture,
    })


@api_view(['POST'])
def change_password(request):
    user = request.user
    old_password = request.data.get('old_password')
    new_password = request.data.get('new_password')

    if not old_password or not new_password:
        return Response({"error": "Both old and new password are required."}, status=status.HTTP_400_BAD_REQUEST)

    if not user.check_password(old_password):
        return Response({"error": "Old password is incorrect."}, status=status.HTTP_400_BAD_REQUEST)

    user.set_password(new_password)
    user.save()
    return Response({"message": "Password changed successfully."})


@api_view(['DELETE'])
def delete_account(request):
    user = request.user
    user.delete()
    return Response({"message": "Account deleted successfully."}, status=status.HTTP_204_NO_CONTENT)

@api_view(['GET'])
def search_users(request):
    query = request.query_params.get('q', '')

    if not query:
        return Response({"error": "Search query is required."}, status=status.HTTP_400_BAD_REQUEST)

    if len(query) < 2:
        return Response({"error": "Search query must be at least 2 characters."}, status=status.HTTP_400_BAD_REQUEST)

    users = User.objects.filter(
        models.Q(username__icontains=query) | models.Q(email__icontains=query)
    ).exclude(id=request.user.id)[:10]

    return Response([{
        "id": u.id,
        "username": u.username,
        "email": u.email,
        "name": u.profile.name,
        "profile_picture": u.profile.profile_picture,
    } for u in users])

@csrf_exempt
def list_friends(request):
    if request.method == "GET":
        user_id = request.GET.get("user_id")

        if not user_id:
            return JsonResponse({"error": "user_id is required"}, status=400)        
        
        user = User.objects.filter(id=user_id).first()

        if not user:
            return JsonResponse({"error": "User not found"}, status=404)

        friends = FriendRequest.objects.filter(
            (models.Q(sender=user) | models.Q(receiver=user)) &
            models.Q(status="accepted")
        )

        result = []
        for fr in friends:
            if fr.sender == user:
                result.append({
                    "id": fr.receiver.id,
                    "username": fr.receiver.username
                })
            else:
                result.append({
                    "id": fr.sender.id,
                    "username": fr.sender.username
                })
        
        return JsonResponse({"friends": result})
    
@csrf_exempt
def pending_requests(request):
    if request.method == "GET":
        user_id = request.GET.get("user_id")
        user = User.objects.get(id=user_id)

        requests = FriendRequest.objects.filter(
            receiver=user,
            status="pending"
        )

        result = [
            {"id": fr.id, "sender": fr.sender.username}
            for fr in requests
        ]

        return JsonResponse({"pending": result})
    
@csrf_exempt
def sent_requests(request):
    if request.method == "GET":
        user_id = request.GET.get("user_id")
        user = User.objects.filter(id=user_id).first()

        if not user:
            return JsonResponse({"error": "User not found"}, status=404)

        requests = FriendRequest.objects.filter(
            sender=user,
            status="pending"
        )

        result = [
            {"id": fr.id, "receiver": fr.receiver.username}
            for fr in requests
        ]

        return JsonResponse({"sent": result})