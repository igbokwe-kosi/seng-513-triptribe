from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from .models import Trip, Activity, Accommodation, Rental, Flight, Country, Location
from .serializers import TripSerializer, ActivitySerializer, AccommodationSerializer, RentalSerializer, FlightSerializer, CountrySerializer, LocationSerializer


@api_view(['GET', 'POST'])
def get_trips(request):
    if request.method == 'GET':
        trips = Trip.objects.filter(group__members=request.user)
        serializer = TripSerializer(trips, many=True)
        return Response(serializer.data)

    if request.method == 'POST':
        serializer = TripSerializer(data=request.data)
        if serializer.is_valid():
    
            member_ids = request.data.get('member_ids', [])
            existing_group_id = request.data.get('group_id', None)
            photo = request.data.get('photo', '')
            background = request.data.get('background', 'none')

            from groups.models import Group
            group = Group.objects.create(
                name=f"{serializer.validated_data['name']} Group",
                leader=request.user,
            )

            group.members.add(request.user)

            if member_ids:
                from django.contrib.auth.models import User
                for uid in member_ids:
                    try:
                        user = User.objects.get(id=uid)
                        group.members.add(user)
                    except User.DoesNotExist:
                        pass

            if existing_group_id:
                try:
                    existing_group = Group.objects.get(id=existing_group_id)
                    for member in existing_group.members.all():
                        group.members.add(member)
                except Group.DoesNotExist:
                    pass

            trip = serializer.save(group=group, photo=photo, background=background)
            return Response(TripSerializer(trip).data, status=status.HTTP_201_CREATED)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT', 'DELETE'])
def get_trip(request, trip_id):
    try:
        trip = Trip.objects.get(id=trip_id)
    except Trip.DoesNotExist:
        return Response({"error": "Trip not found"}, status=status.HTTP_404_NOT_FOUND)

    if trip.group and request.user not in trip.group.members.all():
        return Response({"error": "You are not a member of this trip."}, status=status.HTTP_403_FORBIDDEN)

    if request.method == 'GET':
        serializer = TripSerializer(trip)
        return Response(serializer.data)

    if request.method == 'PUT':
        serializer = TripSerializer(trip, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    if request.method == 'DELETE':
        trip.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(['GET', 'POST'])
def trip_flights(request, trip_id):
    try:
        trip = Trip.objects.get(id=trip_id)
    except Trip.DoesNotExist:
        return Response({"error": "Trip not found"}, status=status.HTTP_404_NOT_FOUND)
    
    if trip.group and request.user not in trip.group.members.all():
        return Response({"error": "You are not a member of this trip."}, status=status.HTTP_403_FORBIDDEN)

    if request.method == 'GET':
        flights = Flight.objects.filter(trip=trip)
        serializer = FlightSerializer(flights, many=True)
        return Response(serializer.data)

    if request.method == 'POST':
        serializer = FlightSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(trip=trip)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    

@api_view(['GET', 'PUT', 'DELETE'])
def trip_flight_detail(request, trip_id, flight_id):
    try:
        trip = Trip.objects.get(id=trip_id)
    except Trip.DoesNotExist:
        return Response({"error": "Trip not found"}, status=status.HTTP_404_NOT_FOUND)
    
    if trip.group and request.user not in trip.group.members.all():
        return Response({"error": "You are not a member of this trip."}, status=status.HTTP_403_FORBIDDEN)

    try:
        flight = Flight.objects.get(id=flight_id, trip=trip)
    except Flight.DoesNotExist:
        return Response({"error": "Flight not found"}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        serializer = FlightSerializer(flight)
        return Response(serializer.data)

    if request.method == 'PUT':
        serializer = FlightSerializer(flight, data=request.data)
        if serializer.is_valid():
            serializer.save(trip=trip)
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    if request.method == 'DELETE':
        flight.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(['GET', 'POST'])
def trip_activities(request, trip_id):
    try:
        trip = Trip.objects.get(id=trip_id)
    except Trip.DoesNotExist:
        return Response({"error": "Trip not found"}, status=status.HTTP_404_NOT_FOUND)

    if trip.group and request.user not in trip.group.members.all():
        return Response({"error": "You are not a member of this trip."}, status=status.HTTP_403_FORBIDDEN)

    if request.method == 'GET':
        activities = Activity.objects.filter(trip=trip)
        serializer = ActivitySerializer(activities, many=True, context={"trip": trip})
        return Response(serializer.data)

    if request.method == 'POST':
        serializer = ActivitySerializer(data=request.data, context={"trip": trip})
        if serializer.is_valid():
            serializer.save(trip=trip)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT', 'DELETE'])
def trip_activity_detail(request, trip_id, activity_id):
    try:
        trip = Trip.objects.get(id=trip_id)
    except Trip.DoesNotExist:
        return Response({"error": "Trip not found"}, status=status.HTTP_404_NOT_FOUND)

    if trip.group and request.user not in trip.group.members.all():
        return Response({"error": "You are not a member of this trip."}, status=status.HTTP_403_FORBIDDEN)

    try:
        activity = Activity.objects.get(id=activity_id, trip=trip)
    except Activity.DoesNotExist:
        return Response({"error": "Activity not found"}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        serializer = ActivitySerializer(activity, context={"trip": trip})
        return Response(serializer.data)

    if request.method == 'PUT':
        serializer = ActivitySerializer(activity, data=request.data, context={"trip": trip})
        if serializer.is_valid():
            serializer.save(trip=trip)
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    if request.method == 'DELETE':
        activity.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(['GET', 'POST'])
def trip_accommodations(request, trip_id):
    try:
        trip = Trip.objects.get(id=trip_id)
    except Trip.DoesNotExist:
        return Response({"error": "Trip not found"}, status=status.HTTP_404_NOT_FOUND)
    
    if trip.group and request.user not in trip.group.members.all():
        return Response({"error": "You are not a member of this trip."}, status=status.HTTP_403_FORBIDDEN)

    if request.method == 'GET':
        accommodations = Accommodation.objects.filter(trip=trip)
        serializer = AccommodationSerializer(accommodations, many=True, context={"trip": trip})
        return Response(serializer.data)

    if request.method == 'POST':
        serializer = AccommodationSerializer(data=request.data, context={"trip": trip})
        if serializer.is_valid():
            serializer.save(trip=trip)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT', 'DELETE'])
def trip_accommodation_detail(request, trip_id, accommodation_id):
    try:
        trip = Trip.objects.get(id=trip_id)
    except Trip.DoesNotExist:
        return Response({"error": "Trip not found"}, status=status.HTTP_404_NOT_FOUND)

    if trip.group and request.user not in trip.group.members.all():
        return Response({"error": "You are not a member of this trip."}, status=status.HTTP_403_FORBIDDEN)

    try:
        accommodation = Accommodation.objects.get(id=accommodation_id, trip=trip)
    except Accommodation.DoesNotExist:
        return Response({"error": "Accommodation not found"}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        serializer = AccommodationSerializer(accommodation, context={"trip": trip})
        return Response(serializer.data)

    if request.method == 'PUT':
        serializer = AccommodationSerializer(accommodation, data=request.data, context={"trip": trip})
        if serializer.is_valid():
            serializer.save(trip=trip)
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    if request.method == 'DELETE':
        accommodation.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
    

@api_view(['GET', 'POST'])
def trip_rentals(request, trip_id):
    try:
        trip = Trip.objects.get(id=trip_id)
    except Trip.DoesNotExist:
        return Response({"error": "Trip not found"}, status=status.HTTP_404_NOT_FOUND)
    
    if trip.group and request.user not in trip.group.members.all():
        return Response({"error": "You are not a member of this trip."}, status=status.HTTP_403_FORBIDDEN)
    
    if request.method == 'GET':
        rentals = Rental.objects.filter(trip=trip)
        serializer = RentalSerializer(rentals, many=True, context={"trip": trip})
        return Response(serializer.data)

    if request.method == 'POST':
        serializer = RentalSerializer(data=request.data, context={"trip": trip})
        if serializer.is_valid():
            serializer.save(trip=trip)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT', 'DELETE'])
def trip_rental_detail(request, trip_id, rental_id):
    try:
        trip = Trip.objects.get(id=trip_id)
    except Trip.DoesNotExist:
        return Response({"error": "Trip not found"}, status=status.HTTP_404_NOT_FOUND)

    if trip.group and request.user not in trip.group.members.all():
        return Response({"error": "You are not a member of this trip."}, status=status.HTTP_403_FORBIDDEN)

    try:
        rental = Rental.objects.get(id=rental_id, trip=trip)
    except Rental.DoesNotExist:
        return Response({"error": "Rental not found"}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        serializer = RentalSerializer(rental, context={"trip": trip})
        return Response(serializer.data)

    if request.method == 'PUT':
        serializer = RentalSerializer(rental, data=request.data, context={"trip": trip})
        if serializer.is_valid():
            serializer.save(trip=trip)
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    if request.method == 'DELETE':
        rental.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
    

@api_view(['GET'])
def countries(request):
    name = request.query_params.get('name')
    if name:
        queryset = Country.objects.filter(name__icontains=name)
    else:
        queryset = Country.objects.all()
    serializer = CountrySerializer(queryset, many=True)
    return Response(serializer.data)


@api_view(['GET'])
def country_detail(request, code):
    try:
        country = Country.objects.get(code=code)
    except Country.DoesNotExist:
        return Response({"error": "Country not found"}, status=status.HTTP_404_NOT_FOUND)
    serializer = CountrySerializer(country)
    return Response(serializer.data)


@api_view(['GET'])
def locations(request):
    country_code = request.query_params.get('country')
    if country_code:
        queryset = Location.objects.filter(country_code=country_code)
    else:
        queryset = Location.objects.all()
    serializer = LocationSerializer(queryset, many=True)
    return Response(serializer.data)


@api_view(['GET'])
def location_detail(request, slug):
    try:
        location = Location.objects.get(slug=slug)
    except Location.DoesNotExist:
        return Response({"error": "Location not found"}, status=status.HTTP_404_NOT_FOUND)
    serializer = LocationSerializer(location)
    return Response(serializer.data)

@api_view(['GET'])
def trip_invite_code(request, trip_id):
    try:
        trip = Trip.objects.get(id=trip_id)
    except Trip.DoesNotExist:
        return Response({"error": "Trip not found"}, status=status.HTTP_404_NOT_FOUND)

    if trip.group and request.user not in trip.group.members.all():
        return Response({"error": "You are not a member of this trip."}, status=status.HTTP_403_FORBIDDEN)

    return Response({"invite_code": trip.invite_code})


@api_view(['POST'])
def join_trip(request):
    invite_code = request.data.get("invite_code")

    if not invite_code:
        return Response({"error": "invite_code is required."}, status=status.HTTP_400_BAD_REQUEST)

    try:
        trip = Trip.objects.get(invite_code=invite_code.upper())
    except Trip.DoesNotExist:
        return Response({"error": "Invalid invite code."}, status=status.HTTP_404_NOT_FOUND)

    if not trip.group:
        return Response({"error": "This trip has no group."}, status=status.HTTP_400_BAD_REQUEST)


    trip.group.members.add(request.user)

    return Response({
        "message": f"Successfully joined {trip.name}!",
        "trip_id": trip.id,
        "trip_name": trip.name,
        "invite_code": trip.invite_code,
    })