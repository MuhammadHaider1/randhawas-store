import json
import os

from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from django.core.files.base import ContentFile
from django.db import transaction
from django.db.models import Q, Sum, Count
from django.shortcuts import get_object_or_404
from rest_framework import generics, status, views
from rest_framework.exceptions import ValidationError
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.response import Response

from apps.orders.models import Order
from apps.orders.serializers import OrderListSerializer, OrderStatusSerializer
from apps.products.models import Product, Category, ProductImage, Color, Review, BlogPost
from apps.products.serializers import ReviewSerializer
from .permissions import IsDashboardAdmin
from .serializers import (
    CustomerSerializer, AdminProductSerializer, AdminProductListSerializer,
    CategorySerializer, AdminOrderSerializer, ColorSerializer, ProductImageSerializer,
    AdminBlogPostSerializer,
)

User = get_user_model()

ALLOWED_IMAGE_CONTENT_TYPES = {
    'image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif', 'image/avif',
}
MAX_IMAGE_SIZE = 8 * 1024 * 1024  # 8 MB per image


def _parse_list(value):
    if value is None or value == '':
        return None
    if isinstance(value, (list, tuple)):
        return list(value)
    if isinstance(value, str):
        try:
            parsed = json.loads(value)
        except (ValueError, TypeError):
            parsed = [part.strip() for part in value.split(',') if part.strip()]
        return parsed if isinstance(parsed, list) else None
    return None


def _parse_int_ids(value):
    items = _parse_list(value)
    if items is None:
        return set()
    ids = set()
    for item in items:
        try:
            ids.add(int(item))
        except (TypeError, ValueError):
            continue
    return ids


def _validate_image_files(files):
    errors = []
    for uploaded in files:
        content_type = (getattr(uploaded, 'content_type', '') or '').lower()
        if content_type and content_type not in ALLOWED_IMAGE_CONTENT_TYPES:
            errors.append(
                f'"{getattr(uploaded, "name", "image")}": unsupported type. Use JPG, PNG, WebP or GIF.'
            )
            continue
        if getattr(uploaded, 'size', 0) > MAX_IMAGE_SIZE:
            errors.append(
                f'"{getattr(uploaded, "name", "image")}": image is larger than 8 MB.'
            )
    if errors:
        raise ValidationError({'images': errors})


def _apply_image_order(product, ordered):
    """Persist the given image sequence: index 0 becomes the primary/cover image."""
    ordered = [img for img in ordered if img and img.pk]
    if not ordered:
        ProductImage.objects.filter(product=product).update(is_primary=False)
        return
    primary_id = ordered[0].pk
    ProductImage.objects.filter(product=product).exclude(pk=primary_id).update(is_primary=False)
    for idx, img in enumerate(ordered):
        ProductImage.objects.filter(pk=img.pk).update(
            sort_order=idx,
            is_primary=(idx == 0),
        )


def _product_images_payload(product):
    images = product.images.all().order_by('sort_order', 'id')
    return ProductImageSerializer(images, many=True).data


def _sync_product_images(product, request, files=None):
    """Apply deletions, uploads and ordering in a single save workflow.

    ``image_order`` may contain existing image IDs (e.g. 12) and tokens for
    newly uploaded files in ``request.FILES['images']`` (e.g. "new:0").
    """
    if files is None:
        files = request.FILES.getlist('images')

    delete_ids = _parse_int_ids(request.data.get('delete_image_ids'))
    if delete_ids:
        product.images.filter(id__in=delete_ids).delete()

    order_raw = request.data.get('image_order')
    if order_raw is None:
        order_raw = request.data.get('existing_image_order')
    order = _parse_list(order_raw)

    if order is not None:
        existing = {img.id: img for img in product.images.all()}
        ordered = []
        seen_existing = set()
        created_new = {}

        def create_new(index):
            if index in created_new:
                return created_new[index]
            if 0 <= index < len(files):
                img = ProductImage.objects.create(product=product, image=files[index])
                created_new[index] = img
                return img
            return None

        for token in order:
            if isinstance(token, str) and token.startswith('new:'):
                try:
                    index = int(token.split(':', 1)[1])
                except (TypeError, ValueError):
                    continue
                img = create_new(index)
                if img and img not in ordered:
                    ordered.append(img)
            else:
                try:
                    image_id = int(token)
                except (TypeError, ValueError):
                    continue
                img = existing.get(image_id)
                if img and image_id not in seen_existing:
                    seen_existing.add(image_id)
                    ordered.append(img)

        for img in product.images.all().order_by('sort_order', 'id'):
            if img not in ordered:
                ordered.append(img)

        for index in range(len(files)):
            if index not in created_new:
                img = create_new(index)
                if img:
                    ordered.append(img)
    else:
        ordered = list(product.images.all().order_by('sort_order', 'id'))
        for uploaded in files:
            ordered.append(ProductImage.objects.create(product=product, image=uploaded))

    _apply_image_order(product, ordered)
    # The detail view fetches the product with ``prefetch_related('images')``;
    # drop that cache so the response reflects newly added/deleted/reordered rows.
    cache = getattr(product, '_prefetched_objects_cache', None)
    if cache is not None:
        cache.pop('images', None)


class DashboardStatsView(views.APIView):
    permission_classes = [IsDashboardAdmin]

    def get(self, request):
        total_orders = Order.objects.count()
        pending_orders = Order.objects.filter(status='pending').count()
        total_revenue = Order.objects.aggregate(s=Sum('total'))['s'] or 0
        total_products = Product.objects.filter(is_active=True).count()
        total_customers = User.objects.filter(is_superuser=False, is_staff=False).count()

        top_products = (
            Product.objects.filter(orderitem__order__status__in=['confirmed', 'shipped', 'delivered'])
            .annotate(sold=Count('orderitem'))
            .order_by('-sold')[:5]
            .values('name', 'sold')
        )

        recent_orders = Order.objects.order_by('-created_at')[:5]
        orders_data = OrderListSerializer(recent_orders, many=True).data

        advance_orders = Order.objects.filter(~Q(payment_method='cod')).count()
        pending_verification = Order.objects.filter(payment_method__in=['advance_easypaisa', 'advance_bank'], payment_status='received').count()

        pending_payment_orders = Order.objects.filter(
            payment_method__in=['advance_easypaisa', 'advance_bank'],
            payment_status__in=['pending', 'received']
        ).prefetch_related('items').order_by('-created_at')
        pending_payment_data = AdminOrderSerializer(pending_payment_orders, many=True, context={'request': request}).data

        return Response({
            'total_orders': total_orders,
            'pending_orders': pending_orders,
            'total_revenue': total_revenue,
            'total_products': total_products,
            'total_customers': total_customers,
            'advance_orders': advance_orders,
            'pending_verification': pending_verification,
            'top_products': top_products,
            'recent_orders': orders_data,
            'pending_payment_orders': pending_payment_data,
        })


class CustomerListView(generics.ListAPIView):
    queryset = User.objects.filter(is_superuser=False).order_by('-date_joined')
    serializer_class = CustomerSerializer
    permission_classes = [IsDashboardAdmin]


class CustomerDetailView(generics.RetrieveUpdateAPIView):
    queryset = User.objects.all()
    serializer_class = CustomerSerializer
    permission_classes = [IsDashboardAdmin]


class CustomerPasswordView(views.APIView):
    permission_classes = [IsDashboardAdmin]

    def post(self, request, pk):
        user = get_object_or_404(User, pk=pk)
        new_password = str(request.data.get('new_password') or '')
        if len(new_password) < 8:
            return Response({'error': 'Password must be at least 8 characters long.'}, status=status.HTTP_400_BAD_REQUEST)
        try:
            validate_password(new_password, user=user)
        except DjangoValidationError as exc:
            return Response({'error': ' '.join(exc.messages)}, status=status.HTTP_400_BAD_REQUEST)
        user.set_password(new_password)
        user.save(update_fields=['password'])
        return Response({'detail': 'Password updated successfully.'})


class OrderListView(generics.ListAPIView):
    queryset = Order.objects.all().prefetch_related('items').order_by('-created_at')
    serializer_class = OrderListSerializer
    permission_classes = [IsDashboardAdmin]
    filterset_fields = ['status', 'payment_method', 'payment_status']

    def get_queryset(self):
        qs = super().get_queryset()
        payment_method = self.request.query_params.get('payment_method')
        payment_status = self.request.query_params.get('payment_status')
        if payment_method:
            qs = qs.filter(payment_method=payment_method)
        if payment_status:
            qs = qs.filter(payment_status=payment_status)
        return qs


class OrderDetailView(generics.RetrieveUpdateAPIView):
    queryset = Order.objects.all()
    permission_classes = [IsDashboardAdmin]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get(self, request, *args, **kwargs):
        instance = self.get_object()
        return Response(AdminOrderSerializer(instance).data)

    def patch(self, request, *args, **kwargs):
        instance = self.get_object()
        serializer = OrderStatusSerializer(instance, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()

        receipt = request.FILES.get('payment_receipt')
        if receipt:
            instance.payment_receipt = receipt
            instance.save(update_fields=['payment_receipt'])

        return Response(AdminOrderSerializer(instance).data)


class ProductListView(generics.ListCreateAPIView):
    queryset = Product.objects.all().select_related('category').prefetch_related('images').order_by('-created_at')
    permission_classes = [IsDashboardAdmin]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_serializer_class(self):
        if self.request.method == 'GET':
            return AdminProductListSerializer
        return AdminProductSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        params = self.request.query_params
        q = (params.get('q') or params.get('search') or '').strip()
        if q:
            qs = qs.filter(
                Q(name__icontains=q)
                | Q(slug__icontains=q)
                | Q(sku__icontains=q)
                | Q(category__name__icontains=q)
            )
        category = params.get('category')
        if category:
            qs = qs.filter(category_id=category) if str(category).isdigit() else qs.none()
        stock = (params.get('stock') or '').lower()
        if stock == 'in':
            qs = qs.filter(is_in_stock=True)
        elif stock == 'out':
            qs = qs.filter(is_in_stock=False)
        elif stock == 'low':
            qs = qs.filter(stock_count__gt=0, stock_count__lte=5)
        active = params.get('is_active')
        if active in ('true', '1'):
            qs = qs.filter(is_active=True)
        elif active in ('false', '0'):
            qs = qs.filter(is_active=False)
        return qs

    def create(self, request, *args, **kwargs):
        files = request.FILES.getlist('images')
        _validate_image_files(files)
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        with transaction.atomic():
            product = serializer.save()
            _sync_product_images(product, request, files)
        data = AdminProductSerializer(product, context={'request': request}).data
        return Response(data, status=status.HTTP_201_CREATED)


class ProductDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Product.objects.all().select_related('category').prefetch_related('images')
    serializer_class = AdminProductSerializer
    permission_classes = [IsDashboardAdmin]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        files = request.FILES.getlist('images')
        _validate_image_files(files)
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        with transaction.atomic():
            product = serializer.save()
            _sync_product_images(product, request, files)
        data = AdminProductSerializer(product, context={'request': request}).data
        return Response(data)


class ProductDuplicateView(views.APIView):
    permission_classes = [IsDashboardAdmin]

    def post(self, request, pk):
        original = get_object_or_404(Product.objects.prefetch_related('images'), pk=pk)
        with transaction.atomic():
            clone = Product.objects.create(
                name=f'{original.name} (Copy)'[:200],
                slug='',
                sku='',
                category=original.category,
                description=original.description,
                short_description=original.short_description,
                price=original.price,
                discount_percent=original.discount_percent,
                gender=original.gender,
                heel_type=original.heel_type,
                heel_height=original.heel_height,
                sizes=original.sizes,
                colors=original.colors,
                attributes=original.attributes,
                stock_count=original.stock_count,
                is_in_stock=original.is_in_stock,
                is_featured=False,
                is_coming_soon=original.is_coming_soon,
                is_active=False,
                meta_title=original.meta_title,
                meta_description=original.meta_description,
            )
            for image in original.images.all().order_by('sort_order', 'id'):
                try:
                    image.image.open('rb')
                    content = image.image.read()
                    image.image.close()
                    new_image = ProductImage(
                        product=clone,
                        is_primary=image.is_primary,
                        alt_text=image.alt_text,
                        sort_order=image.sort_order,
                    )
                    filename = os.path.basename(image.image.name or 'image.jpg')
                    new_image.image.save(filename, ContentFile(content), save=False)
                    new_image.save()
                except Exception:
                    # If a storage backend cannot stream the original file,
                    # keep the duplicated product without that image.
                    continue
            _apply_image_order(clone, list(clone.images.all().order_by('sort_order', 'id')))
        data = AdminProductSerializer(clone, context={'request': request}).data
        return Response(data, status=status.HTTP_201_CREATED)


class ProductImageUploadView(views.APIView):
    permission_classes = [IsDashboardAdmin]
    parser_classes = [MultiPartParser, FormParser]

    def get(self, request, pk):
        product = get_object_or_404(Product, pk=pk)
        return Response({'images': _product_images_payload(product)})

    def post(self, request, pk):
        product = get_object_or_404(Product, pk=pk)
        files = request.FILES.getlist('images')
        if not files and 'image' in request.FILES:
            files = [request.FILES['image']]
        if not files:
            return Response(
                {'images': ['Choose at least one image to upload.']},
                status=status.HTTP_400_BAD_REQUEST,
            )
        _validate_image_files(files)
        existing = list(product.images.all().order_by('sort_order', 'id'))
        start = len(existing)
        for idx, uploaded in enumerate(files):
            ProductImage.objects.create(product=product, image=uploaded, sort_order=start + idx)
        _apply_image_order(product, list(product.images.all().order_by('sort_order', 'id')))
        return Response({'images': _product_images_payload(product)}, status=status.HTTP_201_CREATED)


class ProductImageDetailView(views.APIView):
    permission_classes = [IsDashboardAdmin]

    def patch(self, request, pk, image_id):
        product = get_object_or_404(Product, pk=pk)
        image = get_object_or_404(ProductImage, pk=image_id, product=product)
        if 'alt_text' in request.data:
            image.alt_text = str(request.data.get('alt_text') or '')[:200]
            image.save(update_fields=['alt_text'])
        if str(request.data.get('is_primary', '')).lower() in ('true', '1', 'yes'):
            ordered = [image] + [
                img for img in product.images.all().order_by('sort_order', 'id')
                if img.pk != image.pk
            ]
            _apply_image_order(product, ordered)
        return Response({'images': _product_images_payload(product)})

    def delete(self, request, pk, image_id):
        product = get_object_or_404(Product, pk=pk)
        image = get_object_or_404(ProductImage, pk=image_id, product=product)
        image.delete()
        remaining = list(product.images.all().order_by('sort_order', 'id'))
        _apply_image_order(product, remaining)
        return Response({
            'detail': 'Image deleted.',
            'images': _product_images_payload(product),
        })


class ProductImageReorderView(views.APIView):
    permission_classes = [IsDashboardAdmin]

    def patch(self, request, pk):
        product = get_object_or_404(Product, pk=pk)
        tokens = _parse_list(request.data.get('image_ids'))
        if tokens is None:
            return Response(
                {'image_ids': ['Provide an ordered list of image IDs.']},
                status=status.HTTP_400_BAD_REQUEST,
            )
        images = {img.id: img for img in product.images.all()}
        ordered = []
        unknown = []
        for token in tokens:
            try:
                image_id = int(token)
            except (TypeError, ValueError):
                unknown.append(str(token))
                continue
            img = images.get(image_id)
            if img:
                if img not in ordered:
                    ordered.append(img)
            else:
                unknown.append(str(token))
        if unknown:
            return Response(
                {'image_ids': [f'Unknown image IDs for this product: {", ".join(unknown)}']},
                status=status.HTTP_400_BAD_REQUEST,
            )
        for img in product.images.all().order_by('sort_order', 'id'):
            if img not in ordered:
                ordered.append(img)
        _apply_image_order(product, ordered)
        return Response({'images': _product_images_payload(product)})


class ColorListView(generics.ListCreateAPIView):
    queryset = Color.objects.all().order_by('sort_order', 'name')
    serializer_class = ColorSerializer
    permission_classes = [IsDashboardAdmin]


class ColorDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Color.objects.all()
    serializer_class = ColorSerializer
    permission_classes = [IsDashboardAdmin]


class CategoryListView(generics.ListCreateAPIView):
    queryset = Category.objects.all().order_by('name')
    serializer_class = CategorySerializer
    permission_classes = [IsDashboardAdmin]


class CategoryDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [IsDashboardAdmin]


class DashboardDataView(views.APIView):
    permission_classes = [IsDashboardAdmin]

    def get(self, request):
        orders = Order.objects.all().prefetch_related('items').order_by('-created_at')
        products = Product.objects.all().select_related('category').prefetch_related('images').order_by('-created_at')
        customers = User.objects.filter(is_superuser=False).order_by('-date_joined')

        return Response({
            'orders': AdminOrderSerializer(orders, many=True).data,
            'products': AdminProductSerializer(products, many=True).data,
            'customers': CustomerSerializer(customers, many=True).data,
        })


class ReviewListView(generics.ListAPIView):
    queryset = Review.objects.all().select_related('product').order_by('-created_at')
    serializer_class = ReviewSerializer
    permission_classes = [IsDashboardAdmin]


class ReviewDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Review.objects.all()
    serializer_class = ReviewSerializer
    permission_classes = [IsDashboardAdmin]


class BlogPostListView(generics.ListCreateAPIView):
    queryset = BlogPost.objects.all().order_by('-published_at', '-created_at')
    serializer_class = AdminBlogPostSerializer
    permission_classes = [IsDashboardAdmin]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_queryset(self):
        qs = super().get_queryset()
        params = self.request.query_params
        q = (params.get('q') or params.get('search') or '').strip()
        if q:
            qs = qs.filter(
                Q(title__icontains=q)
                | Q(slug__icontains=q)
                | Q(category__icontains=q)
                | Q(excerpt__icontains=q)
            )
        published = params.get('is_published')
        if published in ('true', '1'):
            qs = qs.filter(is_published=True)
        elif published in ('false', '0'):
            qs = qs.filter(is_published=False)
        return qs

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        post = serializer.save()
        data = AdminBlogPostSerializer(post, context={'request': request}).data
        return Response(data, status=status.HTTP_201_CREATED)


class BlogPostDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = BlogPost.objects.all()
    serializer_class = AdminBlogPostSerializer
    permission_classes = [IsDashboardAdmin]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        if str(request.data.get('remove_cover_image', '')).lower() in ('true', '1', 'yes'):
            if instance.cover_image:
                instance.cover_image.delete(save=False)
            instance.cover_image = None
            instance.save(update_fields=['cover_image'])
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        post = serializer.save()
        data = AdminBlogPostSerializer(post, context={'request': request}).data
        return Response(data)
