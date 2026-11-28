"""Orders of the store: who bought what, when, and at which price."""
from decimal import Decimal

from django.conf import settings
from django.core.validators import MinValueValidator
from django.db import models

from catalog.models import Product


class Order(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", "Pendiente de pago"
        PAID = "paid", "Pagado"
        SHIPPED = "shipped", "Enviado"
        CANCELLED = "cancelled", "Cancelado"

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="orders", verbose_name="usuario")
    created_at = models.DateTimeField("fecha", auto_now_add=True)
    status = models.CharField("estado", max_length=12, choices=Status.choices, default=Status.PENDING)
    total = models.DecimalField("total", max_digits=12, decimal_places=2, default=Decimal("0"))

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "pedido"
        verbose_name_plural = "pedidos"

    def __str__(self):
        return f"Pedido #{self.pk} de {self.user}"


class OrderItem(models.Model):
    """One line of an order. `unit_price` freezes the price at the moment of the purchase."""

    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="items", verbose_name="pedido")
    product = models.ForeignKey(Product, on_delete=models.PROTECT, related_name="order_items", verbose_name="producto")
    quantity = models.PositiveIntegerField("cantidad", validators=[MinValueValidator(1)])
    unit_price = models.DecimalField("precio unitario", max_digits=10, decimal_places=2)

    class Meta:
        verbose_name = "línea de pedido"
        verbose_name_plural = "líneas de pedido"

    @property
    def subtotal(self):
        return self.unit_price * self.quantity

    def __str__(self):
        return f"{self.quantity} × {self.product.name}"
