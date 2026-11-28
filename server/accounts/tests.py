"""Login tests: success with identity and token, failure, and the token in the Authorization header."""
from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.test import APITestCase


class LoginTests(APITestCase):
    @classmethod
    def setUpTestData(cls):
        cls.password = "clave-solo-de-prueba"
        cls.user = get_user_model().objects.create_user("ana", password=cls.password, first_name="Ana")

    def test_login_returns_identity_and_token(self):
        response = self.client.post("/api/auth/login/", {"username": "ana", "password": self.password}, format="json")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.json()["user"]["username"], "ana")
        self.assertEqual(response.json()["token"], Token.objects.get(user=self.user).key)
        self.assertNotIn("password", response.json()["user"])

    def test_wrong_password_is_rejected_without_saying_which_part_failed(self):
        response = self.client.post("/api/auth/login/", {"username": "ana", "password": "otra"}, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(response.json(), {"detail": ["Usuario o contraseña incorrectos."]})

    def test_empty_fields_are_reported(self):
        response = self.client.post("/api/auth/login/", {"username": "", "password": ""}, format="json")
        self.assertEqual(set(response.json()), {"username", "password"})

    def test_me_needs_the_token_and_logout_invalidates_it(self):
        self.assertEqual(self.client.get("/api/auth/me/").status_code, status.HTTP_401_UNAUTHORIZED)
        token = self.client.post("/api/auth/login/", {"username": "ana", "password": self.password}, format="json").json()["token"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {token}")
        self.assertEqual(self.client.get("/api/auth/me/").json()["first_name"], "Ana")
        self.assertEqual(self.client.post("/api/auth/logout/").status_code, status.HTTP_204_NO_CONTENT)
        self.assertEqual(self.client.get("/api/auth/me/").status_code, status.HTTP_401_UNAUTHORIZED)
