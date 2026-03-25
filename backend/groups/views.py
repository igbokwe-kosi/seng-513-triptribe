from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from .models import Group
from .serializers import GroupSerializer

@api_view(['GET', 'POST'])
def groups(request):
    if request.method == 'GET':
        all_groups = Group.objects.all()
        serializer = GroupSerializer(all_groups, many=True)
        return Response(serializer.data)

    if request.method == 'POST':
        serializer = GroupSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)