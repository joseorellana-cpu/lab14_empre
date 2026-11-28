"""API tests of the catalog: nested category, filter by category and CRUD."""
from decimal import Decimal

from django.contrib.auth import get_user_model

from django.db import connection
from django.test.utils import CaptureQueriesContext
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Category, Product


class CatalogApiTests(APITestCase):
    @classmethod
    def setUpTestData(cls):
        cls.books = Category.objects.create(name="Libros", description="Libros técnicos")
        cls.home = Category.objects.create(name="Hogar", description="Para la casa")
        for i in range(5):
            Product.objects.create(category=cls.books, name=f"Libro {i}", price=Decimal("10.00"), stock=3)
        Product.objects.create(category=cls.home, name="Taza", price=Decimal("5.50"), stock=10)
        cls.staff = get_user_model().objects.create_user("tienda", password="x-staff-test", is_staff=True)

    def setUp(self):
        # Writes to the catalog are for the store staff (S14); reads stay public.
        self.client.force_authenticate(self.staff)

    def test_list_nests_the_category_with_its_description(self):
        response = self.client.get("/api/products/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        first = response.json()[0]
        self.assertEqual(set(first), {"id", "name", "description", "price", "stock", "image", "category", "updated_at"})
        self.assertEqual(first["category"], {"id": self.books.id, "name": "Libros", "description": "Libros técnicos"})

    def test_one_request_one_query_however_many_products(self):
        # select_related: the nested category does not add one query per product (no N+1).
        with CaptureQueriesContext(connection) as queries:
            self.client.get("/api/products/")
        self.assertEqual(len(queries), 1)

    def test_filter_by_category(self):
        response = self.client.get(f"/api/products/?category={self.home.id}")
        self.assertEqual([p["name"] for p in response.json()], ["Taza"])

    def test_categories_are_listed_from_the_api(self):
        response = self.client.get("/api/categories/")
        self.assertEqual([c["name"] for c in response.json()], ["Hogar", "Libros"])

    def test_create_with_category_id_and_answer_with_nested_category(self):
        payload = {"name": "Libro nuevo", "description": "", "price": "20.00", "stock": 4, "category_id": self.books.id}
        response = self.client.post("/api/products/", payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.json()["category"]["name"], "Libros")

    def test_create_validates_name_price_and_category(self):
        response = self.client.post("/api/products/", {"name": " ", "price": "-1", "stock": 1}, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(set(response.json()), {"name", "price", "category_id"})

    def test_update_and_delete(self):
        product = Product.objects.get(name="Taza")
        response = self.client.patch(f"/api/products/{product.id}/", {"price": "6.00", "category_id": self.books.id}, format="json")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.json()["price"], "6.00")
        self.assertEqual(response.json()["category"]["id"], self.books.id)

        response = self.client.delete(f"/api/products/{product.id}/")
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(Product.objects.filter(id=product.id).exists())

    def test_a_category_with_products_cannot_be_deleted(self):
        response = self.client.delete(f"/api/categories/{self.home.id}/")
        self.assertEqual(response.status_code, status.HTTP_409_CONFLICT)

    def test_anonymous_can_read_but_not_write(self):
        self.client.force_authenticate(None)
        self.assertEqual(self.client.get("/api/products/").status_code, status.HTTP_200_OK)
        response = self.client.post("/api/products/", {"name": "X", "price": "1", "category_id": self.books.id}, format="json")
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
