from django.urls import path
from .views import add_group_member, groups, group_detail, group_members, remove_group_member, transfer_leadership, leave_trip

urlpatterns = [
    path("groups/", groups),
    path("groups/<int:group_id>/", group_detail),
    path("groups/<int:group_id>/members/", group_members),
    path("groups/<int:group_id>/transfer-leader/", transfer_leadership),
    path("groups/<int:group_id>/leave/", leave_trip),
    path("groups/<int:group_id>/add-member/", add_group_member),
    path("groups/<int:group_id>/remove-member/", remove_group_member)
]