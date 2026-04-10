from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from trips.models import Trip, TripMembership
from .models import Poll, Vote
from .serializers import PollSerializer, VoteSerializer


@api_view(['GET', 'POST'])
def trip_polls(request, trip_id):
    try:
        trip = Trip.objects.get(id=trip_id)
    except Trip.DoesNotExist:
        return Response({"error": "Trip not found"}, status=status.HTTP_404_NOT_FOUND)

    if trip.group and request.user not in trip.group.members.all():
        return Response({"error": "You are not a member of this trip."}, status=status.HTTP_403_FORBIDDEN)

    if request.method == 'GET':
        polls = Poll.objects.filter(trip=trip)
        serializer = PollSerializer(polls, many=True)
        return Response(serializer.data)

    if request.method == 'POST':
        membership = TripMembership.objects.filter(trip=trip, user=request.user).first()
        if membership and membership.role == "viewer":
            return Response({"error": "Viewers cannot create polls."}, status=status.HTTP_403_FORBIDDEN)

        tied_to_activity = request.data.get("tied_to_activity", False)
        if tied_to_activity:
            start_time = request.data.get("start_time")
            end_time = request.data.get("end_time")
            if not start_time or not end_time:
                return Response({"error": "Start time and end time are required for activity-tied polls."}, status=status.HTTP_400_BAD_REQUEST)
            if start_time >= end_time:
                return Response({"error": "Start time must be before end time."}, status=status.HTTP_400_BAD_REQUEST)

        serializer = PollSerializer(data=request.data, context={"trip": trip})
        if serializer.is_valid():
            serializer.save(trip=trip)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'POST'])
def poll_votes(request, poll_id):
    try:
        poll = Poll.objects.get(id=poll_id)
    except Poll.DoesNotExist:
        return Response({"error": "Poll not found"}, status=status.HTTP_404_NOT_FOUND)

    if poll.trip.group and request.user not in poll.trip.group.members.all():
        return Response({"error": "You are not a member of this trip."}, status=status.HTTP_403_FORBIDDEN)

    if request.method == 'GET':
        votes = Vote.objects.filter(poll=poll)
        serializer = VoteSerializer(votes, many=True)
        return Response(serializer.data)

    if request.method == 'POST':
        membership = TripMembership.objects.filter(trip=poll.trip, user=request.user).first()
        if membership and membership.role == "viewer":
            return Response({"error": "Viewers cannot vote."}, status=status.HTTP_403_FORBIDDEN)
        user_id = request.data.get("user")
        if Vote.objects.filter(poll=poll, user_id=user_id).exists():
            return Response(
                {"error": "User has already voted on this poll."},
                status=status.HTTP_400_BAD_REQUEST
            )
        serializer = VoteSerializer(data=request.data, context={"poll": poll})
        if serializer.is_valid():
            serializer.save(poll=poll)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['DELETE'])
def poll_delete(request, trip_id, poll_id):
    try:
        trip = Trip.objects.get(id=trip_id)
    except Trip.DoesNotExist:
        return Response({"error": "Trip not found"}, status=status.HTTP_404_NOT_FOUND)

    try:
        poll = Poll.objects.get(id=poll_id, trip=trip)
    except Poll.DoesNotExist:
        return Response({"error": "Poll not found"}, status=status.HTTP_404_NOT_FOUND)

    if request.user != trip.group.leader:
        return Response({"error": "Only the leader can delete polls."}, status=status.HTTP_403_FORBIDDEN)

    poll.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(['GET'])
def poll_detail(request, poll_id):
    try:
        poll = Poll.objects.get(id=poll_id)
    except Poll.DoesNotExist:
        return Response({"error": "Poll not found"}, status=status.HTTP_404_NOT_FOUND)

    if poll.trip.group and request.user not in poll.trip.group.members.all():
        return Response({"error": "You are not a member of this trip."}, status=status.HTTP_403_FORBIDDEN)

    serializer = PollSerializer(poll)
    return Response(serializer.data)


@api_view(['POST'])
def poll_decide(request, trip_id, poll_id):
    try:
        trip = Trip.objects.get(id=trip_id)
    except Trip.DoesNotExist:
        return Response({"error": "Trip not found"}, status=status.HTTP_404_NOT_FOUND)

    if trip.group and request.user not in trip.group.members.all():
        return Response({"error": "You are not a member of this trip."}, status=status.HTTP_403_FORBIDDEN)

    try:
        poll = Poll.objects.get(id=poll_id, trip=trip)
    except Poll.DoesNotExist:
        return Response({"error": "Poll not found"}, status=status.HTTP_404_NOT_FOUND)

    if request.user != trip.group.leader:
        return Response({"error": "Only the group leader can approve or veto."}, status=status.HTTP_403_FORBIDDEN)

    if poll.status != "open":
        return Response({"error": f"Poll is already {poll.status}."}, status=status.HTTP_400_BAD_REQUEST)

    decision = request.data.get("decision")
    if decision not in ["approved", "vetoed"]:
        return Response({"error": "decision must be 'approved' or 'vetoed'."}, status=status.HTTP_400_BAD_REQUEST)

    if decision == "vetoed":
        poll.delete()
        return Response({"message": "Poll rejected and deleted."}, status=status.HTTP_200_OK)

    # decision == "approved"
    if poll.tied_to_activity:
        from trips.models import Activity
        from datetime import datetime
        activity = Activity.objects.create(
            trip=trip,
            name=poll.name,
            desc=poll.desc,
            date=datetime.combine(poll.date, datetime.min.time()),
            start_time=poll.start_time,
            end_time=poll.end_time,
        )
        poll.activity = activity

    poll.status = "approved"
    poll.save()
    serializer = PollSerializer(poll)
    return Response(serializer.data)