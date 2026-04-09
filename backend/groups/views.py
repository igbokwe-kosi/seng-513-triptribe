from tokenize import group

from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from .models import Group
from .serializers import GroupSerializer
from django.contrib.auth.models import User

@api_view(['GET', 'POST'])
def groups(request):
    if request.method == 'GET':
        all_groups = Group.objects.filter(members=request.user, is_trip_group=False)
        serializer = GroupSerializer(all_groups, many=True)
        return Response(serializer.data)

    if request.method == 'POST':
        serializer = GroupSerializer(data=request.data)

        if serializer.is_valid():
            group = serializer.save(leader=request.user)
            group.members.add(request.user)

            return Response(GroupSerializer(group).data, status=status.HTTP_201_CREATED)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
@api_view(['GET', 'PUT', 'DELETE'])
def group_detail(request, group_id):
    try:
        group = Group.objects.get(id=group_id)
    except Group.DoesNotExist:
        return Response({"error": "Group not found"}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        serializer = GroupSerializer(group)
        return Response(serializer.data)

    if request.method == 'PUT':
        serializer = GroupSerializer(group, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    if request.method == 'DELETE':
        group.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(['POST', 'DELETE'])
def group_members(request, group_id):
    try:
        group = Group.objects.get(id=group_id)
    except Group.DoesNotExist:
        return Response({"error": "Group not found"}, status=status.HTTP_404_NOT_FOUND)

    user_id = request.data.get("user_id")
    if not user_id:
        return Response({"error": "user_id is required"}, status=status.HTTP_400_BAD_REQUEST)

    if request.method == 'POST':
        group.members.add(user_id)
        return Response({"message": "Member added"}, status=status.HTTP_200_OK)

    if request.method == 'DELETE':
        group.members.remove(user_id)
        return Response({"message": "Member removed"}, status=status.HTTP_200_OK)


@api_view(['POST'])
def transfer_leadership(request, group_id):
    try:
        group = Group.objects.get(id=group_id)
    except Group.DoesNotExist:
        return Response({"error": "Group not found"}, status=status.HTTP_404_NOT_FOUND)

    new_leader_id = request.data.get("user_id")
    if not new_leader_id:
        return Response({"error": "user_id is required"}, status=status.HTTP_400_BAD_REQUEST)

    try:
        new_leader = User.objects.get(id=new_leader_id)
    except User.DoesNotExist:
        return Response({"error": "User not found"}, status=status.HTTP_404_NOT_FOUND)

    if request.user != group.leader:
        return Response({"error": "Only the group leader can transfer leadership."}, status=status.HTTP_403_FORBIDDEN)

    if not group.members.filter(id=new_leader_id).exists():
        return Response({"error": "User is not a member of this group"}, status=status.HTTP_400_BAD_REQUEST)

    group.leader = new_leader
    group.save()

    serializer = GroupSerializer(group)
    return Response(serializer.data)


@api_view(['POST'])
def leave_trip(request, group_id):
    try:
        group = Group.objects.get(id=group_id)
    except Group.DoesNotExist:
        return Response({"error": "Group not found"}, status=status.HTTP_404_NOT_FOUND)

    if not group.members.filter(id=request.user.id).exists():
        return Response({"error": "You are not a member of this group."}, status=status.HTTP_403_FORBIDDEN)

    if group.leader == request.user:
        other_members = group.members.exclude(id=request.user.id)
        if not other_members.exists():
            # Leader is last member — delete the group
            group.delete()
            return Response({"message": "Group deleted as you were the last member."}, status=status.HTTP_200_OK)
        else:
            # Transfer leadership to first other member
            new_leader = other_members.first()
            group.leader = new_leader
            group.save()
            group.members.remove(request.user)
            return Response({"message": f"Leadership transferred to {new_leader.username}. You have left the group."}, status=status.HTTP_200_OK)

    group.members.remove(request.user)
    return Response({"message": "You have left the group."}, status=status.HTTP_200_OK)

@api_view(['POST'])
def add_group_member(request, group_id):
    try:
        group = Group.objects.get(id=group_id)  
    except Group.DoesNotExist:
        return Response({"error": "Group not found"}, status=status.HTTP_404_NOT_FOUND)
    
    email = request.data.get("email") 
    if not email:
        return Response({"error": "email is required"}, status=status.HTTP_400_BAD_REQUEST)
    try:
        user = User.objects.get(email=email) 
    except User.DoesNotExist:
        return Response({"error": "User not found"}, status=status.HTTP_404_NOT_FOUND)
    group.members.add(user)
    return Response({"message": f"User {user.username} added to group {group.name}"}, status=status.HTTP_200_OK)

@api_view(['POST'])
def remove_group_member(request, group_id):
    try:
        group = Group.objects.get(id=group_id)
    except Group.DoesNotExist:
        return Response({"error": "Group not found"}, status=status.HTTP_404_NOT_FOUND)
    
    email = request.data.get("email")
    if not email:
        return Response({"error": "email is required"}, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        user = User.objects.get(email=email)
    except User.DoesNotExist:
        return Response({"error": "User not found"}, status=status.HTTP_404_NOT_FOUND)
    
    if user not in group.members.all():
        return Response({"error": "User is not a member of this group"}, status=status.HTTP_400_BAD_REQUEST)
    
    group.members.remove(user)
    return Response({"message": f"User {user.username} removed from group {group.name}"}, status=status.HTTP_200_OK)