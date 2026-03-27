from django.test import TestCase
from django.contrib.auth.models import User
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework import status
from .models import Group

class TransferLeadershipTests(TestCase):
    def setUp(self):
        #Runs before every test to create useful testing data
        self.client = APIClient()
        
        self.leader = User.objects.create_user(username="leader", password="pass")
        self.member = User.objects.create_user(username="member", password="pass")
        self.outsider = User.objects.create_user(username="outsider", password="pass")
        
        self.group = Group.objects.create(name="Test Group", leader=self.leader)
        self.group.members.add(self.leader, self.member)

        #Login as leader for authentication
        from rest_framework_simplejwt.tokens import RefreshToken
        refresh = RefreshToken.for_user(self.leader)
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}')
        

    def test_transfer_leadership_success(self):
        response = self.client.post(
            f"/api/groups/{self.group.id}/transfer-leader/",
            {"user_id": self.member.id},
            format='json'
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.group.refresh_from_db()
        self.assertEqual(self.group.leader, self.member)

    def test_transfer_to_non_member_fails(self):
        response = self.client.post(
            f"/api/groups/{self.group.id}/transfer-leader/",
            {"user_id": self.outsider.id},
            format='json'
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_transfer_to_invalid_user_fails(self):
        response = self.client.post(
            f"/api/groups/{self.group.id}/transfer-leader/",
            {"user_id": 99999},
            format='json'
        )
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_missing_user_id_fails(self):
        response = self.client.post(
            f"/api/groups/{self.group.id}/transfer-leader/",
            {},
            format='json'
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_group_not_found_fails(self):
        response = self.client.post(
            "/api/groups/99999/transfer-leader/",
            {"user_id": self.member.id},
            format='json'
        )
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)