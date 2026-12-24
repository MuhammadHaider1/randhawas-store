from rest_framework import permissions


class IsDashboardAdmin(permissions.BasePermission):
    """Allow access to staff users and custom admin-dashboard users."""

    message = 'Admin access is required.'

    def has_permission(self, request, view):
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and (
                user.is_staff
                or user.is_superuser
                or getattr(user, 'is_admin_user', False)
            )
        )
