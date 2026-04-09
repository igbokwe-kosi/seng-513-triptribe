from django.test import TestCase
from django.contrib.auth.models import User
from rest_framework.test import APIClient
from rest_framework import status
from unittest.mock import patch

class LoginTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            username="testuser",
            password="testpass123",
            email="test@example.com"
        )

    def test_login_with_username(self):
        response = self.client.post("/api/auth/login/", {
            "username": "testuser",
            "password": "testpass123"
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("access", response.data)

    def test_login_with_email(self):
        response = self.client.post("/api/auth/login/", {
            "username": "test@example.com",
            "password": "testpass123"
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("access", response.data)

    def test_login_wrong_password_fails(self):
        response = self.client.post("/api/auth/login/", {
            "username": "testuser",
            "password": "wrongpassword"
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_login_nonexistent_email_fails(self):
        response = self.client.post("/api/auth/login/", {
            "username": "nobody@example.com",
            "password": "testpass123"
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_login_nonexistent_username_fails(self):
        response = self.client.post("/api/auth/login/", {
            "username": "nobody",
            "password": "testpass123"
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_register_username_with_at_symbol_fails(self):
        response = self.client.post("/api/auth/register/", {
            "username": "bad@username",
            "password": "testpass123",
            "email": "valid@example.com"
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)


class ContactEmailTests(TestCase):
    def setUp(self):
        self.client = APIClient()

    @patch('users.views.send_generic_email')
    def test_contact_success(self, mock_send):
        response = self.client.post(
            "/api/users/contact/",
            {
                "subject": "Test Subject",
                "message": "Test message body",
                "email": "user@example.com"
            },
            format='json'
        )
        self.assertEqual(response.status_code, 200)
        self.assertTrue(mock_send.called)

    @patch('users.views.send_generic_email')
    def test_contact_missing_fields_fails(self, mock_send):
        response = self.client.post(
            "/api/users/contact/",
            {"email": "user@example.com"},
            format='json'
        )
        self.assertEqual(response.status_code, 400)
        self.assertFalse(mock_send.called)

    @patch('users.views.send_generic_email')
    def test_contact_get_request_fails(self, mock_send):
        response = self.client.get("/api/users/contact/")
        self.assertEqual(response.status_code, 405)


class ForgotPasswordTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            username="testuser",
            password="originalpassword",
            email="test@example.com"
        )

    @patch('users.views.send_generic_email')
    def test_forgot_password_success(self, mock_send):
        response = self.client.post(
            "/api/auth/forgot-password/",
            {"email": "test@example.com"},
            content_type='application/json'
        )
        self.assertEqual(response.status_code, 200)
        self.assertTrue(mock_send.called)

    @patch('users.views.send_generic_email')
    def test_password_actually_changes(self, mock_send):
        self.client.post(
            "/api/auth/forgot-password/",
            {"email": "test@example.com"},
            content_type='application/json'
        )
        self.user.refresh_from_db()
        self.assertFalse(self.user.check_password("originalpassword"))

    @patch('users.views.send_generic_email')
    def test_nonexistent_email_still_returns_success(self, mock_send):
        response = self.client.post(
            "/api/auth/forgot-password/",
            {"email": "nobody@example.com"},
            content_type='application/json'
        )
        self.assertEqual(response.status_code, 200)
        self.assertFalse(mock_send.called)

    @patch('users.views.send_generic_email')
    def test_missing_email_fails(self, mock_send):
        response = self.client.post(
            "/api/auth/forgot-password/",
            {},
            content_type='application/json'
        )
        self.assertEqual(response.status_code, 400)
        self.assertFalse(mock_send.called)

    @patch('users.views.send_generic_email')
    def test_get_request_fails(self, mock_send):
        response = self.client.get("/api/auth/forgot-password/")
        self.assertEqual(response.status_code, 405)