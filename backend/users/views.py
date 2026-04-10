from django.contrib.auth.models import User
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status
from rest_framework_simplejwt.tokens import RefreshToken
from django.db import models
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from .models import FriendRequest, UserProfile
from django.core.validators import validate_email
from django.core.exceptions import ValidationError
from django.core.mail import send_mail
import json
import uuid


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

    if User.objects.filter(email=email).exists():
        return Response({"error": "Email already in use."}, status=status.HTTP_400_BAD_REQUEST)

    if len(password) < 8:
        return Response({"error": "Password must be at least 8 characters long."}, status=status.HTTP_400_BAD_REQUEST)
    if not any(c.isupper() for c in password):
        return Response({"error": "Password must contain at least one uppercase letter."}, status=status.HTTP_400_BAD_REQUEST)
    if not any(c.islower() for c in password):
        return Response({"error": "Password must contain at least one lowercase letter."}, status=status.HTTP_400_BAD_REQUEST)
    if not any(c.isdigit() for c in password):
        return Response({"error": "Password must contain at least one number."}, status=status.HTTP_400_BAD_REQUEST)
    if not any(c in '!@#$%^&*()_+-=[]{}|;:,.<>?' for c in password):
        return Response({"error": "Password must contain at least one special character."}, status=status.HTTP_400_BAD_REQUEST)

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
    profile, _ = UserProfile.objects.get_or_create(user=request.user)
    profile.name = request.data.get('name', profile.name)
    profile.location = request.data.get('location', profile.location)
    profile.profile_picture = request.data.get('profile_picture', profile.profile_picture)
    profile.save()

    email = request.data.get('email')
    if email:
        request.user.email = email
        request.user.save()

    new_username = request.data.get('username')
    if new_username and new_username != request.user.username:
        if '@' in new_username:
            return Response({"error": "Username cannot contain @."}, status=status.HTTP_400_BAD_REQUEST)
        if User.objects.filter(username=new_username).exists():
            return Response({"error": "Username already taken."}, status=status.HTTP_400_BAD_REQUEST)
        request.user.username = new_username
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

    if len(new_password) < 8:
        return Response({"error": "Password must be at least 8 characters long."}, status=status.HTTP_400_BAD_REQUEST)
    if not any(c.isupper() for c in new_password):
        return Response({"error": "Password must contain at least one uppercase letter."}, status=status.HTTP_400_BAD_REQUEST)
    if not any(c.islower() for c in new_password):
        return Response({"error": "Password must contain at least one lowercase letter."}, status=status.HTTP_400_BAD_REQUEST)
    if not any(c.isdigit() for c in new_password):
        return Response({"error": "Password must contain at least one number."}, status=status.HTTP_400_BAD_REQUEST)
    if not any(c in '!@#$%^&*()_+-=[]{}|;:,.<>?' for c in new_password):
        return Response({"error": "Password must contain at least one special character."}, status=status.HTTP_400_BAD_REQUEST)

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

@api_view(['POST'])
def send_friend_request(request):
    receiver_id = request.data.get('user_id')

    if not receiver_id:
        return Response({"error": "user_id is required."}, status=status.HTTP_400_BAD_REQUEST)

    if int(receiver_id) == request.user.id:
        return Response({"error": "You cannot send a friend request to yourself."}, status=status.HTTP_400_BAD_REQUEST)

    try:
        receiver = User.objects.get(id=receiver_id)
    except User.DoesNotExist:
        return Response({"error": "User not found."}, status=status.HTTP_404_NOT_FOUND)

    # check if request already exists
    existing = FriendRequest.objects.filter(
        models.Q(sender=request.user, receiver=receiver) |
        models.Q(sender=receiver, receiver=request.user)
    ).first()

    if existing:
        if existing.status == "accepted":
            return Response({"error": "You are already friends."}, status=status.HTTP_400_BAD_REQUEST)
        if existing.status == "pending":
            return Response({"error": "Friend request already sent."}, status=status.HTTP_400_BAD_REQUEST)

    fr = FriendRequest.objects.create(sender=request.user, receiver=receiver)
    return Response({
        "id": fr.id,
        "to": receiver.username,
        "status": fr.status,
    }, status=status.HTTP_201_CREATED)


@api_view(['POST'])
def respond_friend_request(request):
    request_id = request.data.get('request_id')
    action = request.data.get('action')

    if not request_id or not action:
        return Response({"error": "request_id and action are required."}, status=status.HTTP_400_BAD_REQUEST)

    if action not in ['accept', 'decline']:
        return Response({"error": "action must be 'accept' or 'decline'."}, status=status.HTTP_400_BAD_REQUEST)

    try:
        fr = FriendRequest.objects.get(id=request_id, receiver=request.user)
    except FriendRequest.DoesNotExist:
        return Response({"error": "Friend request not found."}, status=status.HTTP_404_NOT_FOUND)

    if fr.status != "pending":
        return Response({"error": "This request has already been responded to."}, status=status.HTTP_400_BAD_REQUEST)

    fr.status = "accepted" if action == "accept" else "rejected"
    fr.save()
    return Response({"message": f"Friend request {fr.status}.", "status": fr.status})


@api_view(['GET'])
def list_friends(request):
    friends = FriendRequest.objects.filter(
        models.Q(sender=request.user) | models.Q(receiver=request.user),
        status="accepted"
    )

    result = []
    for fr in friends:
        friend = fr.receiver if fr.sender == request.user else fr.sender
        result.append({
            "id": friend.id,
            "username": friend.username,
            "name": friend.profile.name,
            "profile_picture": friend.profile.profile_picture,
        })

    return Response(result)


@api_view(['GET'])
def pending_requests(request):
    requests = FriendRequest.objects.filter(
        receiver=request.user,
        status="pending"
    )

    result = [{
        "id": fr.id,
        "from_user_id": fr.sender.id,
        "from_username": fr.sender.username,
        "from_name": fr.sender.profile.name,
        "created_at": fr.created_at,
    } for fr in requests]

    return Response(result)


@api_view(['GET'])
def sent_requests(request):
    requests = FriendRequest.objects.filter(
        sender=request.user,
        status="pending"
    )

    result = [{
        "id": fr.id,
        "to_user_id": fr.receiver.id,
        "to_username": fr.receiver.username,
        "created_at": fr.created_at,
    } for fr in requests]

    return Response(result)


@api_view(['DELETE'])
def unfriend(request, user_id):
    try:
        fr = FriendRequest.objects.get(
            models.Q(sender=request.user, receiver_id=user_id) |
            models.Q(sender_id=user_id, receiver=request.user),
            status="accepted"
        )
        fr.delete()
        return Response({"message": "Friend removed."})
    except FriendRequest.DoesNotExist:
        return Response({"error": "Friend not found."}, status=status.HTTP_404_NOT_FOUND)
    

def send_generic_email(subject, message, recipient_list):
    return send_mail(
        subject=subject,
        message=message,
        from_email=None,  # uses DEFAULT_FROM_EMAIL
        recipient_list=recipient_list,
        fail_silently=False,
    )


@csrf_exempt
def contact_email(request):
    if request.method == "POST":
        try:
            data = json.loads(request.body)

            subject = data.get("subject")
            message = data.get("message")
            user_email = data.get("email")

            if not subject or not message:
                return JsonResponse({"error": "Missing fields"}, status=400)

            full_message = f"""
New Contact Form Submission

From: {user_email or "Anonymous"}

Message:
{message}
"""

            send_generic_email(
                subject=f"[TripTribe Contact] {subject}",
                message=full_message,
                recipient_list=["TripTribeSupport@gmail.com"],
            )

            return JsonResponse({"success": True})

        except Exception as e:
            print(e)
            return JsonResponse({"error": "Failed to send email"}, status=500)

    return JsonResponse({"error": "Invalid request"}, status=405)


@csrf_exempt
def forgot_password(request):
    if request.method != "POST":
        return JsonResponse({"error": "Invalid request"}, status=405)

    try:
        data = json.loads(request.body)
        email = data.get("email")

        if not email:
            return JsonResponse({"error": "Email is required."}, status=400)

        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            #Don't reveal whether the email exists for security
            return JsonResponse({"success": True})
        except User.MultipleObjectsReturned:
            user = User.objects.filter(email=email).first()

        #Generate a random temporary password
        temp_password = uuid.uuid4().hex[:12]

        user.set_password(temp_password)
        user.save()

        send_generic_email(
            subject="[TripTribe] Your Temporary Password",
            message=f"""Hi {user.username},

You requested a password reset for your TripTribe account.

Your temporary password is: {temp_password}

Please log in with this password and then change it on your profile page (Settings → Change Password).

If you did not request this reset, please contact us immediately at TripTribeSupport@gmail.com.

Sincerely, 
— The TripTribe Team
""",
            recipient_list=[user.email],
        )

        return JsonResponse({"success": True})

    except Exception as e:
        print(e)
        return JsonResponse({"error": "Something went wrong."}, status=500)