from django.db import migrations, models
from django.db.models.functions import Lower


def merge_duplicate_customers(apps, schema_editor):
    User = apps.get_model('accounts', 'User')
    Order = apps.get_model('orders', 'Order')

    groups = {}
    for user in User.objects.all().order_by('id'):
        email = (user.email or '').strip().lower()
        if email:
            groups.setdefault(email, []).append(user)

    for email, users in groups.items():
        # Prefer an existing staff account, then the account with the most
        # linked orders, then the oldest account.
        def rank(user):
            linked = Order.objects.filter(user_id=user.id).count()
            return (0 if (user.is_staff or user.is_superuser) else 1, -linked, user.id)

        ordered = sorted(users, key=rank)
        primary = ordered[0]

        for duplicate in ordered[1:]:
            Order.objects.filter(user_id=duplicate.id).update(user_id=primary.id)
            if duplicate.is_staff or duplicate.is_superuser:
                duplicate.email = ''
                duplicate.save(update_fields=['email'])
                continue
            for field in ('first_name', 'last_name', 'phone', 'whatsapp', 'address', 'city'):
                if not getattr(primary, field) and getattr(duplicate, field):
                    setattr(primary, field, getattr(duplicate, field))
            if not primary.is_active and duplicate.is_active:
                primary.is_active = True
            duplicate.delete()

        primary.email = email
        primary.save()
        Order.objects.filter(
            user__isnull=True,
            customer_email__iexact=email,
        ).update(user_id=primary.id)

    for user in User.objects.exclude(email=''):
        email = user.email.strip().lower()
        Order.objects.filter(
            user__isnull=True,
            customer_email__iexact=email,
        ).update(user_id=user.id)
        if user.email != email:
            user.email = email
            user.save(update_fields=['email'])


class Migration(migrations.Migration):

    dependencies = [
        ('accounts', '0001_initial'),
        ('orders', '0005_merge_orders_migrations'),
    ]

    operations = [
        migrations.AddField(
            model_name='user',
            name='address',
            field=models.TextField(blank=True),
        ),
        migrations.AddField(
            model_name='user',
            name='city',
            field=models.CharField(blank=True, max_length=100),
        ),
        migrations.RunPython(merge_duplicate_customers, migrations.RunPython.noop),
        migrations.AddConstraint(
            model_name='user',
            constraint=models.UniqueConstraint(
                Lower('email'),
                condition=~models.Q(email=''),
                name='unique_user_email_ci',
            ),
        ),
    ]
