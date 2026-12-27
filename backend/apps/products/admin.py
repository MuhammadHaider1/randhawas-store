from django.contrib import admin
from django import forms
from django.utils.html import format_html
from .models import Category, Product, ProductImage, Review, Color, SiteBanner, BlogPost

class ProductAdminForm(forms.ModelForm):
    class Meta:
        model = Product
        fields = '__all__'
        widgets = {
            'sizes': forms.Textarea(attrs={'rows': 2, 'placeholder': 'e.g. ["36","37","38"]'}),
            'colors': forms.Textarea(attrs={'rows': 2, 'placeholder': 'e.g. [{"name":"Black","hex":"#000000"}]'}),
            'attributes': forms.Textarea(attrs={'rows': 3, 'placeholder': 'e.g. {"heel_type":"Block Heel","closure":"Zip"}'}),
        }

    def clean_sizes(self):
        val = self.cleaned_data.get('sizes')
        if not val or val == '[]':
            return []
        if isinstance(val, list):
            return val
        import json
        try:
            return json.loads(val)
        except (json.JSONDecodeError, TypeError):
            return []

    def clean_colors(self):
        val = self.cleaned_data.get('colors')
        if not val or val == '[]':
            return []
        if isinstance(val, list):
            return val
        import json
        try:
            return json.loads(val)
        except (json.JSONDecodeError, TypeError):
            return []

    def clean_attributes(self):
        val = self.cleaned_data.get('attributes')
        if not val or val == '{}':
            return {}
        if isinstance(val, dict):
            return val
        import json
        try:
            return json.loads(val)
        except (json.JSONDecodeError, TypeError):
            return {}

class ProductAdmin(admin.ModelAdmin):
    form = ProductAdminForm
    list_display = ['name', 'sku', 'category', 'price', 'is_in_stock', 'is_featured', 'is_active']
    list_filter = ['category', 'is_in_stock', 'is_featured', 'gender']
    search_fields = ['name', 'slug', 'sku']
    prepopulated_fields = {'slug': ('name',)}
    raw_id_fields = ['category']

class CategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'slug', 'parent', 'is_active', 'has_image', 'has_banner']
    list_filter = ['is_active', 'parent']
    search_fields = ['name', 'slug']
    prepopulated_fields = {'slug': ('name',)}
    readonly_fields = ['image_preview', 'banner_preview']
    fieldsets = (
        ('Category details', {
            'fields': ('name', 'slug', 'parent', 'is_active'),
        }),
        ('Category images', {
            'fields': ('image', 'image_preview', 'banner_image', 'banner_preview'),
            'description': (
                'The category image is used on the Home "Shop by Category" cards. '
                'The banner image is used as the wide header banner on this category page '
                '(if left blank, the category image is used instead).'
            ),
        }),
        ('Attributes', {
            'fields': ('attribute_definitions',),
        }),
    )

    @admin.display(boolean=True, description='Image')
    def has_image(self, obj):
        return bool(obj.image)

    @admin.display(boolean=True, description='Banner')
    def has_banner(self, obj):
        return bool(obj.banner_image)

    @admin.display(description='Current category image')
    def image_preview(self, obj):
        if obj and obj.image:
            return format_html(
                '<img src="{}" alt="Category image" style="max-height:150px;max-width:260px;border-radius:10px;object-fit:cover;" />',
                obj.image.url,
            )
        return 'No category image uploaded yet.'

    @admin.display(description='Current banner image')
    def banner_preview(self, obj):
        if obj and obj.banner_image:
            return format_html(
                '<img src="{}" alt="Category banner" style="max-height:150px;max-width:420px;border-radius:10px;object-fit:cover;" />',
                obj.banner_image.url,
            )
        return 'No banner image uploaded yet — the category image will be used as the banner.'


class SiteBannerAdmin(admin.ModelAdmin):
    list_display = ['page', 'preview', 'title', 'is_active', 'updated_at']
    list_editable = ['is_active']
    readonly_fields = ['preview', 'updated_at']
    fieldsets = (
        ('Page', {
            'fields': ('page', 'is_active'),
        }),
        ('Banner image', {
            'fields': ('image', 'preview'),
            'description': (
                'Upload a wide banner image for this page. Recommended size around 1920 x 600. '
                'If left blank, the storefront uses its automatic fallback banner.'
            ),
        }),
        ('Optional text overrides', {
            'fields': ('title', 'subtitle'),
            'description': 'Leave these blank to keep the default storefront heading and subtitle.',
        }),
    )

    @admin.display(description='Banner preview')
    def preview(self, obj):
        if obj and obj.image:
            return format_html(
                '<img src="{}" alt="Banner preview" style="max-height:130px;max-width:360px;border-radius:10px;object-fit:cover;" />',
                obj.image.url,
            )
        return 'No banner image uploaded yet.'


class BlogPostAdmin(admin.ModelAdmin):
    list_display = ['title', 'category', 'slug', 'is_featured', 'is_published', 'published_at', 'updated_at']
    list_filter = ['is_published', 'is_featured', 'category']
    list_editable = ['is_featured', 'is_published']
    search_fields = ['title', 'slug', 'category', 'excerpt', 'content']
    prepopulated_fields = {'slug': ('title',)}
    readonly_fields = ['cover_preview', 'created_at', 'updated_at']
    date_hierarchy = 'published_at'
    fieldsets = (
        ('Article', {
            'fields': ('title', 'slug', 'category', 'excerpt', 'content'),
        }),
        ('Cover image', {
            'fields': ('cover_image', 'cover_preview'),
            'description': (
                'Optional wide cover image (recommended around 1600 x 900). '
                'If left blank, the storefront uses the matching category image.'
            ),
        }),
        ('Publishing', {
            'fields': ('read_time', 'is_featured', 'is_published', 'published_at', 'created_at', 'updated_at'),
            'description': (
                'Leave read time blank to calculate it automatically from the article content. '
                'Use "Content" headings like "## Section heading" to create styled sub-sections.'
            ),
        }),
    )

    @admin.display(description='Current cover image')
    def cover_preview(self, obj):
        if obj and obj.cover_image:
            return format_html(
                '<img src="{}" alt="Cover preview" style="max-height:160px;max-width:360px;border-radius:10px;object-fit:cover;" />',
                obj.cover_image.url,
            )
        return 'No cover image uploaded yet — the matching category image will be used.'


admin.site.register(Category, CategoryAdmin)
admin.site.register(Product, ProductAdmin)
admin.site.register(ProductImage)
admin.site.register(Review)
admin.site.register(Color)
admin.site.register(SiteBanner, SiteBannerAdmin)
admin.site.register(BlogPost, BlogPostAdmin)
