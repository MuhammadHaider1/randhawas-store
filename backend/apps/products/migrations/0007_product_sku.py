from django.db import migrations, models
from django.db.models.functions import Lower


def populate_skus(apps, schema_editor):
    Product = apps.get_model('products', 'Product')
    for product in Product.objects.filter(sku='').order_by('id'):
        product.sku = f'HR-{product.id:05d}'
        product.save(update_fields=['sku'])


class Migration(migrations.Migration):

    dependencies = [
        ('products', '0006_add_category_attributes'),
    ]

    operations = [
        migrations.AddField(
            model_name='product',
            name='sku',
            field=models.CharField(blank=True, db_index=True, help_text='Stock keeping unit / internal code', max_length=64),
        ),
        migrations.RunPython(populate_skus, migrations.RunPython.noop),
        migrations.AddConstraint(
            model_name='product',
            constraint=models.UniqueConstraint(
                Lower('sku'),
                condition=~models.Q(sku=''),
                name='unique_product_sku_ci',
            ),
        ),
    ]
