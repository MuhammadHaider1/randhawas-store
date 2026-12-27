from django.urls import path
from . import views

urlpatterns = [
    path('stats/', views.DashboardStatsView.as_view(), name='dashboard-stats'),
    path('customers/', views.CustomerListView.as_view(), name='dashboard-customers'),
    path('customers/<int:pk>/', views.CustomerDetailView.as_view(), name='dashboard-customer-detail'),
    path('customers/<int:pk>/password/', views.CustomerPasswordView.as_view(), name='dashboard-customer-password'),
    path('orders/', views.OrderListView.as_view(), name='dashboard-orders'),
    path('orders/<int:pk>/', views.OrderDetailView.as_view(), name='dashboard-order-detail'),
    path('products/', views.ProductListView.as_view(), name='dashboard-products'),
    path('products/<int:pk>/duplicate/', views.ProductDuplicateView.as_view(), name='dashboard-product-duplicate'),
    path('products/<int:pk>/images/', views.ProductImageUploadView.as_view(), name='dashboard-product-images'),
    path('products/<int:pk>/images/reorder/', views.ProductImageReorderView.as_view(), name='dashboard-product-images-reorder'),
    path('products/<int:pk>/images/<int:image_id>/', views.ProductImageDetailView.as_view(), name='dashboard-product-image-detail'),
    path('products/<int:pk>/', views.ProductDetailView.as_view(), name='dashboard-product-detail'),
    path('colors/', views.ColorListView.as_view(), name='dashboard-colors'),
    path('colors/<int:pk>/', views.ColorDetailView.as_view(), name='dashboard-color-detail'),
    path('categories/', views.CategoryListView.as_view(), name='dashboard-categories'),
    path('categories/<int:pk>/', views.CategoryDetailView.as_view(), name='dashboard-category-detail'),
    path('data/', views.DashboardDataView.as_view(), name='dashboard-data'),
    path('reviews/', views.ReviewListView.as_view(), name='dashboard-reviews'),
    path('reviews/<int:pk>/', views.ReviewDetailView.as_view(), name='dashboard-review-detail'),
    path('blog/', views.BlogPostListView.as_view(), name='dashboard-blog'),
    path('blog/<int:pk>/', views.BlogPostDetailView.as_view(), name='dashboard-blog-detail'),
]
