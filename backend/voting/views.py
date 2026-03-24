from django.shortcuts import render

# Create your views here.
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from trips.models import Trip
from .models import Poll
from .serializers import PollSerializer


@api_view(['GET', 'POST'])
def trip_polls(request, trip_id):
    try:
        trip = Trip.objects.get(id=trip_id)
    except Trip.DoesNotExist:
        return Response({"error": "Trip not found"}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        polls = Poll.objects.filter(trip=trip)
        serializer = PollSerializer(polls, many=True)
        return Response(serializer.data)

    if request.method == 'POST':
        serializer = PollSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(trip=trip)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)