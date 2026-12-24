from django.contrib import admin
from .models import Order, OrderItem


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    can_delete = False
    readonly_fields = [
        'product', 'product_name', 'product_image', 'size', 'color',
        'quantity', 'price', 'discount_price',
    ]


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    inlines = [OrderItemInline]
    list_display = [
        'order_id', 'customer_name', 'customer_email', 'customer_phone',
        'total', 'payment_method', 'payment_status', 'status', 'is_read', 'created_at',
    ]
    list_filter = ['status', 'payment_status', 'payment_method', 'is_read', 'created_at']
    search_fields = ['order_id', 'customer_name', 'customer_email', 'customer_phone', 'city']
    readonly_fields = ['order_id', 'created_at', 'updated_at']
    raw_id_fields = ['user']
    list_select_related = ['user']
    date_hierarchy = 'created_at'
    list_per_page = 25
