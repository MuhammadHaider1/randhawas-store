from rest_framework import serializers
from apps.products.models import Product
from .models import Order, OrderItem

class OrderItemSerializer(serializers.ModelSerializer):
    product = serializers.PrimaryKeyRelatedField(
        queryset=Product.objects.all(), required=False, allow_null=True
    )
    quantity = serializers.IntegerField(min_value=1, required=False, default=1)
    product_image = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    size = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    color = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    discount_price = serializers.DecimalField(max_digits=10, decimal_places=2, required=False, allow_null=True)

    class Meta:
        model = OrderItem
        fields = ['product', 'product_name', 'product_image', 'size', 'color', 'quantity', 'price', 'discount_price']

class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True)
    payment_receipt = serializers.ImageField(required=False, allow_null=True)

    class Meta:
        model = Order
        fields = [
            'id', 'order_id', 'customer_name', 'customer_email',
            'customer_phone', 'customer_whatsapp', 'shipping_address',
            'city', 'notes', 'subtotal', 'discount_amount', 'bank_discount', 'total',
            'payment_method', 'payment_status', 'advance_amount', 'payment_receipt',
            'status', 'items', 'created_at'
        ]
        read_only_fields = ['order_id', 'payment_status', 'status', 'created_at']

    def validate_customer_email(self, value):
        return str(value or '').strip().lower()

    def validate_items(self, items):
        if not items:
            raise serializers.ValidationError('Your order has no items.')

        # A product can appear on multiple lines (different size/color), so
        # check the combined quantity against the current stock count.
        requested = {}
        products = {}
        for item in items:
            product = item.get('product')
            quantity = item.get('quantity') or 0
            if not product:
                continue
            requested[product.pk] = requested.get(product.pk, 0) + quantity
            products[product.pk] = product

        errors = []
        for pk, quantity in requested.items():
            product = products[pk]
            if not product.is_active:
                errors.append(f'{product.name} is no longer available.')
                continue
            if not product.is_in_stock:
                errors.append(f'{product.name} is out of stock.')
                continue
            if product.is_coming_soon:
                errors.append(f'{product.name} is coming soon and cannot be ordered yet.')
                continue
            available = max(0, int(product.stock_count or 0))
            if quantity > available:
                if available <= 0:
                    errors.append(f'{product.name} is out of stock.')
                else:
                    errors.append(
                        f'Only {available} left in stock for {product.name} '
                        f'(requested {quantity}).'
                    )

        if errors:
            raise serializers.ValidationError(errors)
        return items

    def create(self, validated_data):
        items_data = validated_data.pop('items')
        order = Order.objects.create(**validated_data)
        for item_data in items_data:
            OrderItem.objects.create(order=order, **item_data)
        return order

class OrderListSerializer(serializers.ModelSerializer):
    item_count = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = [
            'id', 'order_id', 'customer_name', 'customer_phone',
            'total', 'bank_discount', 'payment_method', 'payment_status', 'advance_amount', 'payment_receipt',
            'status', 'is_read', 'item_count', 'created_at'
        ]

    def get_item_count(self, obj):
        return obj.items.count()

class OrderStatusSerializer(serializers.ModelSerializer):
    class Meta:
        model = Order
        fields = ['status', 'payment_status', 'advance_amount', 'bank_discount']
