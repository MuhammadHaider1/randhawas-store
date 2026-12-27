import json
import re

from django.contrib.auth import get_user_model
from django.db import models
from django.utils.text import slugify
from rest_framework import serializers

from apps.accounts.validators import FakeEmailError, validate_real_email
from apps.products.models import Product, Category, ProductImage, Color, BlogPost
from apps.orders.models import Order
from apps.orders.serializers import OrderItemSerializer

User = get_user_model()

HEX_COLOR_RE = re.compile(r'^#[0-9A-Fa-f]{6}$')


class CustomerSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(read_only=True)
    order_count = serializers.SerializerMethodField()
    total_spent = serializers.SerializerMethodField()
    last_order_at = serializers.SerializerMethodField()
    orders = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name', 'full_name',
            'phone', 'whatsapp', 'address', 'city', 'is_active',
            'date_joined', 'last_login', 'order_count', 'total_spent',
            'last_order_at', 'orders',
        ]
        read_only_fields = ['order_count', 'total_spent', 'last_order_at', 'orders', 'date_joined', 'last_login']

    def _orders_queryset(self, obj):
        query = models.Q(user=obj)
        if obj.email:
            query |= models.Q(user__isnull=True, customer_email__iexact=obj.email)
        return Order.objects.filter(query).prefetch_related('items').order_by('-created_at')

    def validate_username(self, value):
        username = str(value or '').strip()
        if not username:
            raise serializers.ValidationError('Username is required.')
        qs = User.objects.filter(username__iexact=username)
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError('A user with that username already exists.')
        return username

    def validate_email(self, value):
        try:
            email = validate_real_email(value, check_delivery=False)
        except FakeEmailError as exc:
            raise serializers.ValidationError(str(exc))
        qs = User.objects.filter(email__iexact=email)
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError('Another account already uses this email address.')
        return email

    def update(self, instance, validated_data):
        old_email = (instance.email or '').strip().lower()
        instance = super().update(instance, validated_data)
        new_email = (instance.email or '').strip().lower()
        if new_email:
            guest_orders = Order.objects.filter(user__isnull=True)
            if old_email and new_email != old_email:
                guest_orders = guest_orders.filter(customer_email__iexact=old_email)
                guest_orders.update(customer_email=new_email, user=instance)
            else:
                guest_orders.filter(customer_email__iexact=new_email).update(user=instance)
        return instance

    def get_order_count(self, obj):
        return self._orders_queryset(obj).count()

    def get_total_spent(self, obj):
        total = self._orders_queryset(obj).aggregate(s=models.Sum('total'))['s']
        return float(total) if total else 0

    def get_last_order_at(self, obj):
        order = self._orders_queryset(obj).first()
        return order.created_at if order else None

    def get_orders(self, obj):
        data = []
        for order in self._orders_queryset(obj):
            items = list(order.items.all())
            data.append({
                'id': order.id,
                'order_id': order.order_id,
                'status': order.status,
                'payment_status': order.payment_status,
                'payment_method': order.payment_method,
                'total': float(order.total),
                'created_at': order.created_at,
                'customer_name': order.customer_name,
                'customer_phone': order.customer_phone,
                'customer_whatsapp': order.customer_whatsapp,
                'shipping_address': order.shipping_address,
                'city': order.city,
                'notes': order.notes,
                'item_count': len(items),
                'items': [
                    {
                        'product_name': item.product_name,
                        'quantity': item.quantity,
                        'price': float(item.price),
                        'size': item.size,
                        'color': item.color,
                        'product_image': item.product_image,
                    }
                    for item in items
                ],
            })
        return data


class CategorySerializer(serializers.ModelSerializer):
    slug = serializers.SlugField(required=False, allow_blank=True, max_length=120)
    parent_name = serializers.CharField(source='parent.name', read_only=True)
    name = serializers.CharField(max_length=100)

    class Meta:
        model = Category
        fields = [
            'id', 'name', 'slug', 'parent', 'parent_name', 'image', 'banner_image',
            'is_active', 'attribute_definitions', 'created_at',
        ]
        read_only_fields = ['created_at']

    def validate_name(self, value):
        name = str(value or '').strip()
        if not name:
            raise serializers.ValidationError('Category name is required.')
        qs = Category.objects.filter(name__iexact=name)
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError('A category with this name already exists.')
        return name

    def validate_slug(self, value):
        slug = str(value or '').strip()
        if not slug:
            return ''
        qs = Category.objects.filter(slug=slug)
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError('A category with this slug already exists.')
        return slug

    def validate_parent(self, value):
        if value and self.instance:
            if value.pk == self.instance.pk:
                raise serializers.ValidationError('A category cannot be its own parent.')
            node = value
            while node is not None:
                if node.pk == self.instance.pk:
                    raise serializers.ValidationError('This parent would create a category loop.')
                node = node.parent
        return value

    def _unique_slug(self, name, provided='', exclude_pk=None):
        base = slugify(provided or name) or 'category'
        slug = base
        counter = 1
        qs = Category.objects.filter(slug=slug)
        if exclude_pk:
            qs = qs.exclude(pk=exclude_pk)
        while qs.exists():
            slug = f'{base}-{counter}'
            counter += 1
            qs = Category.objects.filter(slug=slug)
            if exclude_pk:
                qs = qs.exclude(pk=exclude_pk)
        return slug

    def create(self, validated_data):
        name = validated_data.get('name', '')
        slug = validated_data.get('slug', '')
        validated_data['slug'] = self._unique_slug(name, slug)
        return super().create(validated_data)

    def update(self, instance, validated_data):
        name = validated_data.get('name', instance.name)
        slug = validated_data.get('slug', instance.slug)
        if not slug:
            slug = self._unique_slug(name, '', exclude_pk=instance.pk)
        validated_data['slug'] = slug
        return super().update(instance, validated_data)


class ColorSerializer(serializers.ModelSerializer):
    name = serializers.CharField(max_length=50)
    hex_code = serializers.CharField(max_length=7, required=False, default='#000000', allow_blank=True)

    class Meta:
        model = Color
        fields = ['id', 'name', 'hex_code', 'sort_order']

    def validate_name(self, value):
        name = str(value or '').strip()
        if not name:
            raise serializers.ValidationError('Color name is required.')
        qs = Color.objects.filter(name__iexact=name)
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError('A color with this name already exists.')
        return name

    def validate_hex_code(self, value):
        code = str(value or '').strip() or '#000000'
        if not code.startswith('#'):
            code = f'#{code}'
        if len(code) == 4:
            code = '#' + ''.join(ch * 2 for ch in code[1:])
        if not HEX_COLOR_RE.match(code):
            raise serializers.ValidationError('Hex code must look like #RRGGBB.')
        return code.upper()


class ProductImageSerializer(serializers.ModelSerializer):
    image = serializers.SerializerMethodField()
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = ProductImage
        fields = ['id', 'image', 'image_url', 'is_primary', 'alt_text', 'sort_order']

    def get_image(self, obj):
        return obj.image_url

    def get_image_url(self, obj):
        return obj.image_url


class AdminProductListSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)
    primary_image = serializers.SerializerMethodField()
    images_count = serializers.SerializerMethodField()
    discount_price = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True, allow_null=True)
    has_discount = serializers.BooleanField(read_only=True)

    class Meta:
        model = Product
        fields = [
            'id', 'name', 'slug', 'sku', 'category', 'category_name',
            'price', 'discount_percent', 'discount_price', 'has_discount',
            'colors', 'sizes', 'stock_count', 'is_in_stock', 'is_active',
            'is_featured', 'is_coming_soon', 'primary_image', 'images_count',
            'created_at', 'updated_at',
        ]

    def get_primary_image(self, obj):
        # ``images`` is prefetched (ordered by sort_order) on the list queryset,
        # so this avoids an extra query per product.
        images = list(obj.images.all())
        img = next((item for item in images if item.is_primary), images[0] if images else None)
        return img.image_url if img else None

    def get_images_count(self, obj):
        return len(list(obj.images.all()))


class AdminProductSerializer(serializers.ModelSerializer):
    category = serializers.PrimaryKeyRelatedField(
        queryset=Category.objects.all(),
        required=True,
        allow_null=False,
        error_messages={
            'required': 'Please choose a category.',
            'does_not_exist': 'Selected category does not exist.',
            'incorrect_type': 'Invalid category.',
        },
    )
    category_name = serializers.CharField(source='category.name', read_only=True)
    name = serializers.CharField(
        max_length=200,
        error_messages={
            'required': 'Product name is required.',
            'blank': 'Product name is required.',
            'max_length': 'Product name must be 200 characters or fewer.',
        },
    )
    price = serializers.DecimalField(
        max_digits=10,
        decimal_places=2,
        error_messages={
            'required': 'Price is required.',
            'invalid': 'Enter a valid price.',
            'max_digits': 'Price is too large.',
            'max_decimal_places': 'Price can have at most 2 decimal places.',
            'max_whole_digits': 'Price is too large.',
        },
    )
    slug = serializers.SlugField(required=False, allow_blank=True, max_length=250)
    sku = serializers.CharField(required=False, allow_blank=True, max_length=64)
    images = ProductImageSerializer(many=True, read_only=True)
    primary_image = serializers.SerializerMethodField()
    discount_price = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True, allow_null=True)
    has_discount = serializers.BooleanField(read_only=True)

    class Meta:
        model = Product
        fields = [
            'id', 'name', 'slug', 'sku', 'category', 'category_name',
            'description', 'short_description', 'price', 'discount_percent',
            'discount_price', 'has_discount', 'gender', 'heel_type', 'heel_height',
            'sizes', 'colors', 'attributes', 'stock_count', 'is_in_stock',
            'is_featured', 'is_coming_soon', 'is_active', 'meta_title',
            'meta_description', 'images', 'primary_image', 'created_at', 'updated_at',
        ]
        read_only_fields = [
            'id', 'category_name', 'discount_price', 'has_discount',
            'images', 'primary_image', 'created_at', 'updated_at',
        ]
        extra_kwargs = {
            'sizes': {'required': False, 'allow_null': True},
            'colors': {'required': False, 'allow_null': True},
            'attributes': {'required': False, 'allow_null': True},
            'description': {'required': False, 'allow_blank': True},
            'short_description': {'required': False, 'allow_blank': True},
            'gender': {'required': False},
            'heel_type': {'required': False, 'allow_blank': True},
            'heel_height': {'required': False, 'allow_blank': True},
            'meta_title': {'required': False, 'allow_blank': True},
            'meta_description': {'required': False, 'allow_blank': True},
            'is_in_stock': {'required': False},
            'is_featured': {'required': False},
            'is_coming_soon': {'required': False},
            'is_active': {'required': False},
        }

    def get_primary_image(self, obj):
        images = list(obj.images.all())
        img = next((item for item in images if item.is_primary), images[0] if images else None)
        return img.image_url if img else None

    def validate_name(self, value):
        name = str(value or '').strip()
        if not name:
            raise serializers.ValidationError('Product name is required.')
        if len(name) > 200:
            raise serializers.ValidationError('Product name must be 200 characters or fewer.')
        return name

    def validate_price(self, value):
        if value is None:
            raise serializers.ValidationError('Price is required.')
        if value <= 0:
            raise serializers.ValidationError('Price must be greater than 0.')
        return value

    def validate_discount_percent(self, value):
        if value is None:
            return 0
        if value < 0 or value > 100:
            raise serializers.ValidationError('Discount must be between 0 and 100.')
        return value

    def validate_stock_count(self, value):
        if value is None:
            return 0
        if value < 0:
            raise serializers.ValidationError('Stock count cannot be negative.')
        return value

    def validate_slug(self, value):
        slug = str(value or '').strip()
        if not slug:
            return ''
        slug = slugify(slug)
        if not slug:
            raise serializers.ValidationError('Please enter a valid slug using letters and numbers.')
        qs = Product.objects.filter(slug__iexact=slug)
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError('A product with this slug already exists.')
        return slug

    def validate_sku(self, value):
        sku = str(value or '').strip()
        if not sku:
            return ''
        qs = Product.objects.filter(sku__iexact=sku)
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError('A product with this SKU already exists.')
        return sku

    def validate_sizes(self, value):
        if value is None:
            return []
        if not isinstance(value, list):
            raise serializers.ValidationError('Sizes must be a list of values.')
        cleaned = []
        seen = set()
        for item in value:
            size = str(item).strip()
            if not size:
                continue
            key = size.lower()
            if key in seen:
                continue
            seen.add(key)
            cleaned.append(size[:20])
        if len(cleaned) > 50:
            raise serializers.ValidationError('Add at most 50 sizes.')
        return cleaned

    def validate_colors(self, value):
        if value is None:
            return []
        if not isinstance(value, list):
            raise serializers.ValidationError('Colors must be a list of colors.')
        cleaned = []
        seen = set()
        for item in value:
            if isinstance(item, str):
                name, hex_code = item.strip(), '#000000'
            elif isinstance(item, dict):
                name = str(item.get('name') or '').strip()
                hex_code = str(item.get('hex') or item.get('hex_code') or '#000000').strip()
            else:
                raise serializers.ValidationError('Each color must have a name and hex code.')
            if not name:
                continue
            if not hex_code.startswith('#'):
                hex_code = f'#{hex_code}'
            if len(hex_code) == 4:
                hex_code = '#' + ''.join(ch * 2 for ch in hex_code[1:])
            if not HEX_COLOR_RE.match(hex_code):
                raise serializers.ValidationError(f'Invalid hex code for color "{name}". Use #RRGGBB.')
            key = name.lower()
            if key in seen:
                continue
            seen.add(key)
            cleaned.append({'name': name[:50], 'hex': hex_code.upper()})
        if len(cleaned) > 100:
            raise serializers.ValidationError('Add at most 100 colors.')
        return cleaned

    def validate_attributes(self, value):
        if value is None:
            return {}
        if not isinstance(value, dict):
            raise serializers.ValidationError('Attributes must be an object.')
        return value

    def to_representation(self, instance):
        data = super().to_representation(instance)
        for field in ('sizes', 'colors', 'attributes'):
            val = data.get(field)
            if isinstance(val, str):
                try:
                    data[field] = json.loads(val)
                except (json.JSONDecodeError, TypeError):
                    data[field] = {} if field == 'attributes' else []
        return data

    def to_internal_value(self, data):
        # Multipart requests arrive as an immutable QueryDict; copy it before
        # turning the JSON-string fields into real lists/objects.
        parsed = data.dict() if hasattr(data, 'dict') else dict(data)
        for field in ('sizes', 'colors', 'attributes'):
            val = parsed.get(field)
            if isinstance(val, str):
                try:
                    parsed[field] = json.loads(val or ('{}' if field == 'attributes' else '[]'))
                except (json.JSONDecodeError, TypeError):
                    parsed[field] = {} if field == 'attributes' else []
        return super().to_internal_value(parsed)

    def create(self, validated_data):
        if 'slug' in validated_data and not validated_data['slug']:
            validated_data.pop('slug')
        if 'sku' in validated_data and not validated_data['sku']:
            validated_data.pop('sku')
        return super().create(validated_data)

    def update(self, instance, validated_data):
        if 'slug' in validated_data and not validated_data['slug']:
            validated_data.pop('slug')
        if 'sku' in validated_data and not validated_data['sku']:
            validated_data.pop('sku')
        return super().update(instance, validated_data)


class AdminOrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = '__all__'
        read_only_fields = ['order_id', 'created_at']


class AdminBlogPostSerializer(serializers.ModelSerializer):
    slug = serializers.SlugField(required=False, allow_blank=True, max_length=220)
    cover_image = serializers.ImageField(required=False, allow_null=True)
    reading_time = serializers.SerializerMethodField()

    class Meta:
        model = BlogPost
        fields = [
            'id', 'title', 'slug', 'category', 'excerpt', 'content',
            'cover_image', 'read_time', 'reading_time', 'is_featured',
            'is_published', 'published_at', 'created_at', 'updated_at',
        ]
        read_only_fields = ['created_at', 'updated_at', 'reading_time']

    def get_reading_time(self, obj):
        return obj.reading_time

    def validate_title(self, value):
        title = str(value or '').strip()
        if not title:
            raise serializers.ValidationError('Title is required.')
        return title

    def validate_category(self, value):
        category = str(value or '').strip()
        if not category:
            raise serializers.ValidationError('Category is required.')
        return category[:60]

    def validate_content(self, value):
        content = str(value or '').strip()
        if not content:
            raise serializers.ValidationError('Article content is required.')
        return content

    def validate_slug(self, value):
        slug = str(value or '').strip()
        if not slug:
            return ''
        qs = BlogPost.objects.filter(slug=slug)
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError('A blog post with this slug already exists.')
        return slug

    def _unique_slug(self, title, provided='', exclude_pk=None):
        base = slugify(provided or title) or 'article'
        slug = base
        counter = 1
        qs = BlogPost.objects.filter(slug=slug)
        if exclude_pk:
            qs = qs.exclude(pk=exclude_pk)
        while qs.exists():
            slug = f'{base}-{counter}'
            counter += 1
            qs = BlogPost.objects.filter(slug=slug)
            if exclude_pk:
                qs = qs.exclude(pk=exclude_pk)
        return slug

    def create(self, validated_data):
        title = validated_data.get('title', '')
        slug = validated_data.get('slug', '')
        validated_data['slug'] = self._unique_slug(title, slug)
        return super().create(validated_data)

    def update(self, instance, validated_data):
        title = validated_data.get('title', instance.title)
        slug = validated_data.get('slug', instance.slug)
        if not slug:
            slug = self._unique_slug(title, '', exclude_pk=instance.pk)
        validated_data['slug'] = slug
        return super().update(instance, validated_data)
