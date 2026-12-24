from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers

from .validators import FakeEmailError, validate_real_email

User = get_user_model()


def _clean_email(value):
    try:
        return validate_real_email(value)
    except FakeEmailError as exc:
        raise serializers.ValidationError(str(exc))


class RegisterSerializer(serializers.ModelSerializer):
    email = serializers.EmailField(required=True)
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'first_name', 'last_name', 'phone', 'whatsapp']

    def validate_username(self, value):
        username = str(value or '').strip()
        if not username:
            raise serializers.ValidationError('Username is required.')
        if User.objects.filter(username__iexact=username).exists():
            raise serializers.ValidationError('A user with that username already exists.')
        return username

    def validate_email(self, value):
        email = _clean_email(value)
        if User.objects.filter(email__iexact=email).exists():
            raise serializers.ValidationError(
                'An account with this email already exists. Please sign in instead.'
            )
        return email

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)


class LoginSerializer(serializers.Serializer):
    # Accepts either a username or an email address.
    username = serializers.CharField()
    password = serializers.CharField()

    def validate_username(self, value):
        identifier = str(value or '').strip()
        if not identifier:
            raise serializers.ValidationError('Username or email is required.')
        if '@' in identifier:
            try:
                validate_real_email(identifier)
            except FakeEmailError as exc:
                raise serializers.ValidationError(str(exc))
        return identifier


class UserSerializer(serializers.ModelSerializer):
    email = serializers.EmailField(required=False)

    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name',
            'phone', 'whatsapp', 'address', 'city', 'is_admin_user',
        ]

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
        email = _clean_email(value)
        qs = User.objects.filter(email__iexact=email)
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError('An account with this email already exists.')
        return email


class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True, min_length=8)

    def validate_old_password(self, value):
        user = self.context.get('user')
        if not user or not user.check_password(value):
            raise serializers.ValidationError('Current password is incorrect.')
        return value

    def validate_new_password(self, value):
        user = self.context.get('user')
        try:
            validate_password(value, user=user)
        except DjangoValidationError as exc:
            raise serializers.ValidationError(list(exc.messages))
        return value
