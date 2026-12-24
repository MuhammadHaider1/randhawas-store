from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    phone = models.CharField(max_length=20, blank=True)
    whatsapp = models.CharField(max_length=20, blank=True)
    address = models.TextField(blank=True)
    city = models.CharField(max_length=100, blank=True)
    is_admin_user = models.BooleanField(default=False)

    groups = models.ManyToManyField(
        'auth.Group', verbose_name='groups', blank=True,
        related_name='custom_user_set', related_query_name='custom_user',
    )
    user_permissions = models.ManyToManyField(
        'auth.Permission', verbose_name='user permissions', blank=True,
        related_name='custom_user_set', related_query_name='custom_user',
    )

    class Meta:
        db_table = 'users'
        constraints = [
            models.UniqueConstraint(
                models.functions.Lower('email'),
                condition=~models.Q(email=''),
                name='unique_user_email_ci',
            ),
        ]

    @property
    def full_name(self):
        name = f'{self.first_name} {self.last_name}'.strip()
        return name or self.username

    def save(self, *args, **kwargs):
        if self.email:
            self.email = self.email.strip().lower()
        super().save(*args, **kwargs)

    def __str__(self):
        return self.email or self.username
