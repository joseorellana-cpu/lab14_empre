"""Admin of the orders: the order form shows its lines as an inline block."""
from django.contrib import admin

from .models import Order, OrderItem


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    fields = ["product", "quantity", "unit_price", "subtotal"]
    readonly_fields = ["subtotal"]

    @admin.display(description="subtotal")
    def subtotal(self, obj):
        return obj.subtotal if obj.pk else "—"


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ["id", "user", "created_at", "status", "total"]
    list_filter = ["status", "created_at"]
    search_fields = ["user__username"]
    list_select_related = ["user"]
    readonly_fields = ["created_at"]
    inlines = [OrderItemInline]
