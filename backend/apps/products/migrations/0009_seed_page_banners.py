from django.db import migrations


def create_default_banners(apps, schema_editor):
    SiteBanner = apps.get_model('products', 'SiteBanner')
    for page in ('shop', 'about', 'blog'):
        SiteBanner.objects.get_or_create(page=page)


def remove_default_banners(apps, schema_editor):
    SiteBanner = apps.get_model('products', 'SiteBanner')
    SiteBanner.objects.filter(page__in=('shop', 'about', 'blog')).delete()


class Migration(migrations.Migration):

    dependencies = [
        ('products', '0008_sitebanner_category_banner_image'),
    ]

    operations = [
        migrations.RunPython(create_default_banners, remove_default_banners),
    ]
