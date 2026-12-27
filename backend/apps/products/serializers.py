import json
from rest_framework import serializers
from django.db.models import Count
from .models import Category, Product, ProductImage, Review, SiteBanner, BlogPost

class ProductImageSerializer(serializers.ModelSerializer):
    image = serializers.SerializerMethodField()

    class Meta:
        model = ProductImage
        fields = ['id', 'image', 'is_primary', 'alt_text']

    def get_image(self, obj):
        return obj.image_url

class ReviewSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)

    class Meta:
        model = Review
        fields = ['id', 'product', 'product_name', 'customer_name', 'rating', 'comment', 'image', 'is_approved', 'created_at']
        read_only_fields = ['product']

class ProductListSerializer(serializers.ModelSerializer):
    primary_image = serializers.SerializerMethodField()
    category_name = serializers.CharField(source='category.name', read_only=True)

    class Meta:
        model = Product
        fields = [
            'id', 'name', 'slug', 'sku', 'category_name', 'price', 'discount_percent',
            'discount_price', 'has_discount', 'primary_image', 'heel_type',
            'heel_height', 'stock_count', 'is_in_stock', 'is_featured',
            'is_coming_soon', 'sold_count', 'created_at'
        ]

    def get_primary_image(self, obj):
        img = obj.images.filter(is_primary=True).first()
        if not img:
            img = obj.images.first()
        if img:
            return img.image_url
        return None

    sold_count = serializers.SerializerMethodField()

    def get_sold_count(self, obj):
        return obj.orderitem_set.filter(
            order__status__in=['confirmed', 'shipped', 'delivered']
        ).count()

class ProductDetailSerializer(serializers.ModelSerializer):
    images = ProductImageSerializer(many=True, read_only=True)
    reviews = ReviewSerializer(many=True, read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)
    average_rating = serializers.SerializerMethodField()
    review_count = serializers.SerializerMethodField()
    sold_count = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            'id', 'name', 'slug', 'sku', 'category', 'category_name',
            'description', 'short_description', 'price', 'discount_percent',
            'discount_price', 'has_discount', 'gender', 'heel_type',
            'heel_height', 'sizes', 'colors', 'attributes', 'stock_count', 'is_in_stock',
            'is_featured', 'is_coming_soon', 'sold_count', 'images', 'reviews', 'average_rating',
            'review_count', 'meta_title', 'meta_description', 'created_at', 'updated_at'
        ]

    def get_average_rating(self, obj):
        reviews = obj.reviews.filter(is_approved=True)
        if reviews.exists():
            return round(sum(r.rating for r in reviews) / reviews.count(), 1)
        return 0

    def get_review_count(self, obj):
        return obj.reviews.filter(is_approved=True).count()

    def get_sold_count(self, obj):
        return obj.orderitem_set.filter(
            order__status__in=['confirmed', 'shipped', 'delivered']
        ).count()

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

class CategorySerializer(serializers.ModelSerializer):
    product_count = serializers.SerializerMethodField()
    children = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = ['id', 'name', 'slug', 'image', 'banner_image', 'product_count', 'is_active', 'parent', 'children', 'attribute_definitions']

    def get_product_count(self, obj):
        if obj.parent is None:
            child_ids = obj.children.values_list('id', flat=True)
            return Product.objects.filter(category_id__in=list(child_ids) + [obj.id], is_active=True).count()
        return obj.products.filter(is_active=True).count()

    def get_children(self, obj):
        children = obj.children.filter(is_active=True).order_by('name')
        return CategorySerializer(children, many=True, context=self.context).data if children.exists() else []

class SiteBannerSerializer(serializers.ModelSerializer):
    class Meta:
        model = SiteBanner
        fields = ['page', 'image', 'title', 'subtitle', 'updated_at']

class BlogPostSerializer(serializers.ModelSerializer):
    read_time = serializers.SerializerMethodField()

    class Meta:
        model = BlogPost
        fields = [
            'id', 'title', 'slug', 'category', 'excerpt', 'content',
            'cover_image', 'read_time', 'is_featured', 'is_published',
            'published_at', 'created_at', 'updated_at',
        ]

    def get_read_time(self, obj):
        return obj.reading_time
