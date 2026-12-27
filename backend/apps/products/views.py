from django.shortcuts import get_object_or_404
from rest_framework import generics, filters, permissions
from rest_framework.parsers import MultiPartParser, FormParser
from django.db.models import Q
from django_filters.rest_framework import DjangoFilterBackend
from .models import Category, Product, Review, SiteBanner, BlogPost
from .serializers import (
    CategorySerializer, ProductListSerializer,
    ProductDetailSerializer, ReviewSerializer, SiteBannerSerializer,
    BlogPostSerializer,
)

class CategoryListView(generics.ListAPIView):
    queryset = Category.objects.filter(is_active=True, parent=None).order_by('name').prefetch_related('children')
    serializer_class = CategorySerializer

class SiteBannerListView(generics.ListAPIView):
    queryset = SiteBanner.objects.filter(is_active=True)
    serializer_class = SiteBannerSerializer

class BlogPostListView(generics.ListAPIView):
    queryset = BlogPost.objects.filter(is_published=True).order_by('-published_at', '-created_at')
    serializer_class = BlogPostSerializer
    pagination_class = None

class BlogPostDetailView(generics.RetrieveAPIView):
    queryset = BlogPost.objects.filter(is_published=True)
    serializer_class = BlogPostSerializer
    lookup_field = 'slug'

class ProductListView(generics.ListAPIView):
    queryset = Product.objects.filter(is_active=True).select_related('category').prefetch_related('images')
    serializer_class = ProductListSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = {
        'category': ['exact'],
        'heel_type': ['exact'],
        'heel_height': ['exact'],
        'is_featured': ['exact'],
        'is_coming_soon': ['exact'],
        'price': ['range', 'gte', 'lte'],
        'discount_percent': ['gte'],
    }
    search_fields = ['name', 'description', 'short_description']
    ordering_fields = ['price', '-created_at', 'name']
    ordering = ['-created_at']

    def get_queryset(self):
        qs = super().get_queryset()
        parent = self.request.query_params.get('category__parent')
        if parent:
            try:
                root_id = int(parent)
            except (TypeError, ValueError):
                return qs.none()
            if root_id <= 0:
                return qs.none()
            # A parent category link should include products assigned directly
            # to the parent as well as products in any nested subcategory.
            ids = {root_id}
            frontier = {root_id}
            while frontier:
                child_ids = set(
                    Category.objects.filter(parent_id__in=frontier).values_list('id', flat=True)
                )
                new_ids = child_ids - ids
                if not new_ids:
                    break
                ids |= new_ids
                frontier = new_ids
            qs = qs.filter(Q(category_id__in=ids) | Q(category__parent_id__in=ids))
        return qs

class FeaturedProductListView(generics.ListAPIView):
    queryset = Product.objects.filter(is_active=True, is_featured=True).select_related('category').prefetch_related('images').order_by('-created_at')
    serializer_class = ProductListSerializer

class ComingSoonListView(generics.ListAPIView):
    queryset = Product.objects.filter(is_active=True, is_coming_soon=True).select_related('category').prefetch_related('images').order_by('-created_at')
    serializer_class = ProductListSerializer

class ProductDetailView(generics.RetrieveAPIView):
    queryset = Product.objects.filter(is_active=True).prefetch_related('images', 'reviews')
    serializer_class = ProductDetailSerializer
    lookup_field = 'slug'

class ReviewCreateView(generics.CreateAPIView):
    queryset = Review.objects.all()
    serializer_class = ReviewSerializer
    permission_classes = [permissions.AllowAny]
    parser_classes = [MultiPartParser, FormParser]

    def perform_create(self, serializer):
        product = get_object_or_404(
            Product, slug=self.kwargs['slug'], is_active=True
        )
        serializer.save(product=product)
