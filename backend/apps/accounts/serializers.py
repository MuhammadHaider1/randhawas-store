from rest_framework import serializers
from django.contrib.auth import get_user_model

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
            raise serializers.ValidationError('An account with this email already exists.')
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
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'phone', 'whatsapp', 'is_admin_user']

    def validate_email(self, value):
        return _clean_email(value)
