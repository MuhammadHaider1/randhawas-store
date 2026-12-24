from django import forms
from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.contrib.auth.forms import UserChangeForm, UserCreationForm

from apps.orders.models import Order
from .models import User

admin.site.site_header = "HR's Hub Admin"
admin.site.site_title = "HR's Hub Admin"
admin.site.index_title = "Store Management"


def validate_unique_admin_email(form):
    email = (form.cleaned_data.get('email') or '').strip().lower()
    if not email:
        return email
    qs = User.objects.filter(email__iexact=email)
    if form.instance and form.instance.pk:
        qs = qs.exclude(pk=form.instance.pk)
    if qs.exists():
        raise forms.ValidationError('An account with this email already exists. Only one account per email is allowed.')
    return email


def validate_unique_admin_username(form):
    username = (form.cleaned_data.get('username') or '').strip()
    if not username:
        raise forms.ValidationError('Username is required.')
    qs = User.objects.filter(username__iexact=username)
    if form.instance and form.instance.pk:
        qs = qs.exclude(pk=form.instance.pk)
    if qs.exists():
        raise forms.ValidationError('A user with that username already exists.')
    return username


class AdminUserCreationForm(UserCreationForm):
    class Meta:
        model = User
        fields = (
            'username', 'email', 'first_name', 'last_name',
            'phone', 'whatsapp', 'address', 'city', 'is_admin_user',
        )

    def clean_email(self):
        return validate_unique_admin_email(self)

    def clean_username(self):
        return validate_unique_admin_username(self)


class AdminUserChangeForm(UserChangeForm):
    class Meta(UserChangeForm.Meta):
        model = User

    def clean_email(self):
        return validate_unique_admin_email(self)

    def clean_username(self):
        return validate_unique_admin_username(self)


class CustomerOrderInline(admin.TabularInline):
    model = Order
    fk_name = 'user'
    extra = 0
    can_delete = False
    show_change_link = True
    readonly_fields = [
        'order_id', 'status', 'payment_method', 'payment_status',
        'total', 'customer_name', 'customer_email', 'customer_phone',
        'shipping_address', 'city', 'created_at',
    ]

    def has_add_permission(self, request, obj=None):
        return False


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    form = AdminUserChangeForm
    add_form = AdminUserCreationForm
    list_display = [
        'username', 'full_name', 'email', 'phone', 'whatsapp',
        'orders_count', 'is_active', 'is_admin_user', 'date_joined',
    ]
    list_filter = ['is_active', 'is_staff', 'is_superuser', 'is_admin_user', 'date_joined']
    search_fields = ['username', 'email', 'first_name', 'last_name', 'phone', 'whatsapp', 'city']
    ordering = ['-date_joined']
    list_select_related = []
    fieldsets = BaseUserAdmin.fieldsets + (
        ('Customer Record', {
            'fields': ('phone', 'whatsapp', 'address', 'city', 'is_admin_user'),
        }),
    )
    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': ('username', 'email', 'password1', 'password2'),
        }),
        ('Customer Record', {
            'classes': ('wide',),
            'fields': ('first_name', 'last_name', 'phone', 'whatsapp', 'address', 'city', 'is_admin_user'),
        }),
    )
    inlines = [CustomerOrderInline]

    @admin.display(description='Orders')
    def orders_count(self, obj):
        return obj.orders.count()

    @admin.display(description='Full name', ordering='first_name')
    def full_name(self, obj):
        return obj.full_name
