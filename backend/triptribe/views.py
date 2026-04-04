from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from django.utils import timezone


@api_view(["GET"])
@permission_classes([AllowAny])
def health(request):
    return Response({"status": "ok", "service": "triptribe-backend"})


@api_view(["GET"])
def dashboard(request):
    user = request.user

    from trips.models import Trip
    from trips.serializers import TripSerializer
    upcoming_trips = Trip.objects.filter(
        group__members=user,
        end_date__gte=timezone.now()
    ).order_by('start_date')

    trips_with_countdown = []
    for trip in upcoming_trips:
        days_until = (trip.start_date - timezone.now()).days
        trip_data = TripSerializer(trip).data
        trip_data['days_until'] = max(0, days_until)
        trips_with_countdown.append(trip_data)

    from voting.models import Poll
    user_trips = Trip.objects.filter(group__members=user)
    open_polls = Poll.objects.filter(
        trip__in=user_trips,
        status="open"
    ).exclude(
        votes__user=user
    )

    from voting.serializers import PollSerializer
    unanswered_polls = PollSerializer(open_polls, many=True).data

    friend_requests = []
    try:
        from users.models import FriendRequest
        pending = FriendRequest.objects.filter(
            receiver=user,
            status="pending"
        )
        friend_requests = [{
            "id": fr.id,
            "from_user_id": fr.sender.id,
            "from_username": fr.sender.username,
            "from_name": getattr(fr.sender, 'profile', None) and fr.sender.profile.name or '',
            "created_at": fr.created_at,
        } for fr in pending]
    except Exception as e:
        print("Friend requests error:", e)

    return Response({
        "upcoming_trips": trips_with_countdown,
        "unanswered_polls": unanswered_polls,
        "friend_requests": friend_requests,
    })