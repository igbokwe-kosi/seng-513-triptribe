from django.http import JsonResponse
from rest_framework.response import Response
from rest_framework import status
from .serializers import TripSerializer, ActivitySerializer, AccommodationSerializer, RentalSerializer, FlightSerializer, CountrySerializer, LocationSerializer, MapPinSerializer
from django.contrib.auth.models import User as AuthUser
from .models import Trip, Activity, Accommodation, Rental, Flight, Country, Location, TripMembership, Countdown, MapPin
from django.utils import timezone as tz
from django.utils.dateparse import parse_datetime
from rest_framework.decorators import api_view, permission_classes
from django.contrib.auth import get_user_model

User = get_user_model()

@api_view(['GET', 'POST'])
def get_trips(request):
    if request.method == 'GET':
        trips = Trip.objects.filter(group__members=request.user)
        serializer = TripSerializer(trips, many=True)
        return Response(serializer.data)

    if request.method == 'POST':
        serializer = TripSerializer(data=request.data)
        if serializer.is_valid():

            members_data = request.data.get('members', [])
            member_ids = request.data.get('member_ids', [])
            group_ids = request.data.get('group_ids', [])
            existing_group_id = request.data.get('group_id', None)
            photo = request.data.get('photo', '')
            background = request.data.get('background', 'none')

            from groups.models import Group
            group = Group.objects.create(
                name=f"{serializer.validated_data['name']} Group",
                leader=request.user,
                is_trip_group=True,
            )

            group.members.add(request.user)

            if members_data:
                for m in members_data:
                    try:
                        user = AuthUser.objects.get(id=m['user_id'])
                        group.members.add(user)
                    except (AuthUser.DoesNotExist, KeyError):
                        pass
            elif member_ids:
                for uid in member_ids:
                    try:
                        user = AuthUser.objects.get(id=uid)
                        group.members.add(user)
                    except AuthUser.DoesNotExist:
                        pass

            all_group_ids = group_ids if group_ids else ([existing_group_id] if existing_group_id else [])
            for gid in all_group_ids:
                try:
                    existing_group = Group.objects.get(id=gid)
                    for member in existing_group.members.all():
                        group.members.add(member)
                except Group.DoesNotExist:
                    pass

            trip = serializer.save(group=group, photo=photo, background=background)

            TripMembership.objects.create(trip=trip, user=request.user, role="leader")

            if members_data:
                for m in members_data:
                    try:
                        u = AuthUser.objects.get(id=m['user_id'])
                        role = m.get('role', 'member')
                        if role not in ['member', 'viewer']:
                            role = 'member'
                        TripMembership.objects.update_or_create(trip=trip, user=u, defaults={"role": role})
                    except (AuthUser.DoesNotExist, KeyError):
                        pass
            elif member_ids:
                for uid in member_ids:
                    try:
                        u = AuthUser.objects.get(id=uid)
                        TripMembership.objects.get_or_create(trip=trip, user=u, defaults={"role": "member"})
                    except AuthUser.DoesNotExist:
                        pass
            
            for gid in all_group_ids:
                try:
                    existing_group = Group.objects.get(id=gid)
                    for member in existing_group.members.all():
                        if member != request.user:
                            TripMembership.objects.get_or_create(trip=trip, user=member, defaults={"role": "member"})
                except Group.DoesNotExist:
                    pass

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
        membership = TripMembership.objects.filter(trip=trip, user=request.user).first()
        if not membership or membership.role != "leader":
            return Response({"error": "Only the leader can delete this trip."}, status=status.HTTP_403_FORBIDDEN)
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
        membership = TripMembership.objects.filter(trip=trip, user=request.user).first()
        if membership and membership.role == "viewer":
            return Response({"error": "Viewers cannot add activities."}, status=status.HTTP_403_FORBIDDEN)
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
        membership = TripMembership.objects.filter(trip=trip, user=request.user).first()
        if membership and membership.role == "viewer":
            return Response({"error": "Viewers cannot add accommodations."}, status=status.HTTP_403_FORBIDDEN)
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
        membership = TripMembership.objects.filter(trip=trip, user=request.user).first()
        if membership and membership.role == "viewer":
            return Response({"error": "Viewers cannot add rentals."}, status=status.HTTP_403_FORBIDDEN)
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

    if TripMembership.objects.filter(trip=trip, user=request.user).exists():
        return Response({"error": "You are already a member of this trip."}, status=status.HTTP_400_BAD_REQUEST)

    trip.group.members.add(request.user)
    TripMembership.objects.create(trip=trip, user=request.user, role="member")

    return Response({
        "message": f"Successfully joined {trip.name}!",
        "trip_id": trip.id,
        "trip_name": trip.name,
        "invite_code": trip.invite_code,
        "role": "member",
    })


@api_view(['GET'])
def trip_members(request, trip_id):
    try:
        trip = Trip.objects.get(id=trip_id)
    except Trip.DoesNotExist:
        return Response({"error": "Trip not found"}, status=status.HTTP_404_NOT_FOUND)

    if trip.group and request.user not in trip.group.members.all():
        return Response({"error": "You are not a member of this trip."}, status=status.HTTP_403_FORBIDDEN)

    memberships = TripMembership.objects.filter(trip=trip)
    result = [{
        "user_id": m.user.id,
        "username": m.user.username,
        "name": m.user.profile.name,
        "profile_picture": m.user.profile.profile_picture,
        "role": m.role,
    } for m in memberships]

    return Response(result)


@api_view(['PUT'])
def trip_member_role(request, trip_id, user_id):
    try:
        trip = Trip.objects.get(id=trip_id)
    except Trip.DoesNotExist:
        return Response({"error": "Trip not found"}, status=status.HTTP_404_NOT_FOUND)

    try:
        requester = TripMembership.objects.get(trip=trip, user=request.user)
        if requester.role != "leader":
            return Response({"error": "Only the leader can change roles."}, status=status.HTTP_403_FORBIDDEN)
    except TripMembership.DoesNotExist:
        return Response({"error": "You are not a member of this trip."}, status=status.HTTP_403_FORBIDDEN)

    try:
        membership = TripMembership.objects.get(trip=trip, user_id=user_id)
    except TripMembership.DoesNotExist:
        return Response({"error": "User not found in this trip."}, status=status.HTTP_404_NOT_FOUND)

    new_role = request.data.get("role")
    if new_role not in ["member", "viewer", "leader"]:
        return Response({"error": "Role must be 'member', 'viewer' or 'leader'."}, status=status.HTTP_400_BAD_REQUEST)

    if new_role == "leader":
        requester.role = "member"
        requester.save()

    membership.role = new_role
    membership.save()

    return Response({
        "user_id": membership.user.id,
        "username": membership.user.username,
        "role": membership.role,
    })


@api_view(['DELETE'])
def trip_member_remove(request, trip_id, user_id):
    try:
        trip = Trip.objects.get(id=trip_id)
    except Trip.DoesNotExist:
        return Response({"error": "Trip not found"}, status=status.HTTP_404_NOT_FOUND)

    try:
        requester = TripMembership.objects.get(trip=trip, user=request.user)
        if requester.role != "leader":
            return Response({"error": "Only the leader can remove members."}, status=status.HTTP_403_FORBIDDEN)
    except TripMembership.DoesNotExist:
        return Response({"error": "You are not a member of this trip."}, status=status.HTTP_403_FORBIDDEN)

    try:
        membership = TripMembership.objects.get(trip=trip, user_id=user_id)
    except TripMembership.DoesNotExist:
        return Response({"error": "User not found in this trip."}, status=status.HTTP_404_NOT_FOUND)

    if membership.role == "leader":
        return Response({"error": "Cannot remove the leader."}, status=status.HTTP_400_BAD_REQUEST)

    trip.group.members.remove(membership.user)
    membership.delete()

    return Response({"message": "Member removed from trip."})


@api_view(['GET', 'POST'])
def countdowns(request):
    if request.method == 'GET':
        user_countdowns = Countdown.objects.filter(user=request.user).order_by('target_date')
        result = []
        for c in user_countdowns:
            days_until = (c.target_date - tz.now()).days
            result.append({
                "id": c.id,
                "title": c.title,
                "description": c.description,
                "target_date": c.target_date,
                "days_until": max(0, days_until),
                "trip": c.trip.id if c.trip else None,
                "trip_name": c.trip.name if c.trip else None,
                "created_at": c.created_at,
            })
        return Response(result)

    if request.method == 'POST':
        title = request.data.get('title')
        description = request.data.get('description', '')
        target_date = request.data.get('target_date')
        trip_id = request.data.get('trip', None)

        if not title or not target_date:
            return Response({"error": "title and target_date are required."}, status=status.HTTP_400_BAD_REQUEST)

        parsed_date = parse_datetime(target_date)
        if not parsed_date:
            return Response({"error": "Invalid target_date format. Use ISO 8601 e.g. 2026-08-01T10:00:00Z"}, status=status.HTTP_400_BAD_REQUEST)

        trip = None
        if trip_id:
            try:
                trip = Trip.objects.get(id=trip_id)
                if trip.group and request.user not in trip.group.members.all():
                    return Response({"error": "You are not a member of this trip."}, status=status.HTTP_403_FORBIDDEN)
            except Trip.DoesNotExist:
                return Response({"error": "Trip not found."}, status=status.HTTP_404_NOT_FOUND)

        countdown = Countdown.objects.create(
            user=request.user,
            title=title,
            description=description,
            target_date=parsed_date,
            trip=trip,
        )

        days_until = (countdown.target_date - tz.now()).days
        return Response({
            "id": countdown.id,
            "title": countdown.title,
            "description": countdown.description,
            "target_date": countdown.target_date,
            "days_until": max(0, days_until),
            "trip": countdown.trip.id if countdown.trip else None,
            "trip_name": countdown.trip.name if countdown.trip else None,
            "created_at": countdown.created_at,
        }, status=status.HTTP_201_CREATED)


@api_view(['GET', 'PUT', 'DELETE'])
def countdown_detail(request, countdown_id):
    try:
        countdown = Countdown.objects.get(id=countdown_id, user=request.user)
    except Countdown.DoesNotExist:
        return Response({"error": "Countdown not found."}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        days_until = (countdown.target_date - tz.now()).days
        return Response({
            "id": countdown.id,
            "title": countdown.title,
            "description": countdown.description,
            "target_date": countdown.target_date,
            "days_until": max(0, days_until),
            "trip": countdown.trip.id if countdown.trip else None,
            "trip_name": countdown.trip.name if countdown.trip else None,
            "created_at": countdown.created_at,
        })

    if request.method == 'PUT':
        countdown.title = request.data.get('title', countdown.title)
        countdown.description = request.data.get('description', countdown.description)

        new_target_date = request.data.get('target_date')
        if new_target_date:
            parsed_date = parse_datetime(new_target_date)
            if not parsed_date:
                return Response({"error": "Invalid target_date format. Use ISO 8601 e.g. 2026-08-01T10:00:00Z"}, status=status.HTTP_400_BAD_REQUEST)
            countdown.target_date = parsed_date

        countdown.save()

        days_until = (countdown.target_date - tz.now()).days
        return Response({
            "id": countdown.id,
            "title": countdown.title,
            "description": countdown.description,
            "target_date": countdown.target_date,
            "days_until": max(0, days_until),
            "trip": countdown.trip.id if countdown.trip else None,
            "trip_name": countdown.trip.name if countdown.trip else None,
        })

    if request.method == 'DELETE':
        countdown.delete()
        return Response({"message": "Countdown deleted."}, status=status.HTTP_200_OK)

@api_view(['POST'])
def share_trip(request):
    if request.method != "POST":
        return JsonResponse({"error": "Method not allowed"}, status=405)

    invite_code = request.data.get("invite_code")
    username = request.data.get("username")

    if not invite_code or not username:
        return Response({"error": "Both invite_code and username are required."}, status=400)

    try:
        trip = Trip.objects.get(invite_code=invite_code.upper())
    except Trip.DoesNotExist:
        return Response({"error": "Invalid invite code."}, status=404)

    try:
        membership = TripMembership.objects.get(trip=trip, user=request.user)
        if membership.role == "viewer":
            return Response({"error": "Viewers cannot share this trip."}, status=403)
    except TripMembership.DoesNotExist:
        return Response({"error": "You are not a member of this trip."}, status=403)

    try:
        user_to_add = User.objects.get(username=username)
    except User.DoesNotExist:
        return Response({"error": f"User '{username}' not found."}, status=404)

    if TripMembership.objects.filter(trip=trip, user=user_to_add).exists():
        return Response({"error": f"User '{username}' is already a member."}, status=400)

    trip.group.members.add(user_to_add)
    TripMembership.objects.create(trip=trip, user=user_to_add, role="member")
    return Response({
        "message": f"User '{username}' added successfully.",
        "trip_id": trip.id,
        "trip_name": trip.name,
    })


@api_view(['GET', 'POST'])
def trip_pins(request, trip_id):
    try:
        trip = Trip.objects.get(id=trip_id)
    except Trip.DoesNotExist:
        return Response({"error": "Trip not found"}, status=status.HTTP_404_NOT_FOUND)
    if trip.group and request.user not in trip.group.members.all():
        return Response({"error": "You are not a member of this trip."}, status=status.HTTP_403_FORBIDDEN)
    if request.method == 'GET':
        pins = MapPin.objects.filter(trip=trip)
        serializer = MapPinSerializer(pins, many=True)
        return Response(serializer.data)
    if request.method == 'POST':
        serializer = MapPinSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(trip=trip)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['DELETE'])
def trip_pin_detail(request, trip_id, pin_id):
    try:
        trip = Trip.objects.get(id=trip_id)
        pin = MapPin.objects.get(id=pin_id, trip=trip)
    except (Trip.DoesNotExist, MapPin.DoesNotExist):
        return Response({"error": "Not found"}, status=status.HTTP_404_NOT_FOUND)
    if trip.group and request.user not in trip.group.members.all():
        return Response({"error": "You are not a member of this trip."}, status=status.HTTP_403_FORBIDDEN)
    pin.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)

@api_view(['POST'])
def leave_trip(request, trip_id):
    try:
        trip = Trip.objects.get(id=trip_id)
    except Trip.DoesNotExist:
        return Response({"error": "Trip not found"}, status=status.HTTP_404_NOT_FOUND)

    try:
        membership = TripMembership.objects.get(trip=trip, user=request.user)
    except TripMembership.DoesNotExist:
        return Response({"error": "You are not a member of this trip."}, status=status.HTTP_403_FORBIDDEN)

    if membership.role == "viewer":
        return Response({"error": "Viewers cannot leave the trip."}, status=status.HTTP_403_FORBIDDEN)

    if membership.role == "leader":
        other_members = TripMembership.objects.filter(trip=trip).exclude(user=request.user)
        if not other_members.exists():
            return Response({"error": "You are the last member. Delete the trip instead."}, status=status.HTTP_400_BAD_REQUEST)
        return Response({"error": "Please transfer your leader role before leaving."}, status=status.HTTP_400_BAD_REQUEST)

    trip.group.members.remove(request.user)
    membership.delete()
    return Response({"message": "You have left the trip."}, status=status.HTTP_200_OK)