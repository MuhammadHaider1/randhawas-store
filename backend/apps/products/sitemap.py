from urllib.parse import urljoin
from xml.sax.saxutils import escape

from django.http import HttpResponse
from django.utils import timezone

from .models import Category, Product


SITE_URL = 'https://randhawas-store.vercel.app'


def _absolute_image_url(site, image_url):
    if not image_url:
        return None
    if image_url.startswith(('http://', 'https://')):
        return image_url
    return site + image_url if image_url.startswith('/') else urljoin(site + '/', image_url)


def sitemap_view(request):
    site = SITE_URL.rstrip('/')
    now = timezone.now().date().isoformat()
    lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" '
        'xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    ]

    def add_url(loc, lastmod, changefreq, priority, images=None):
        lines.append('  <url>')
        lines.append(f'    <loc>{escape(loc)}</loc>')
        lines.append(f'    <lastmod>{escape(lastmod)}</lastmod>')
        lines.append(f'    <changefreq>{changefreq}</changefreq>')
        lines.append(f'    <priority>{priority}</priority>')
        for image in images or []:
            title = None
            if isinstance(image, tuple):
                image, title = image
            image_loc = _absolute_image_url(site, image)
            if not image_loc:
                continue
            lines.append('    <image:image>')
            lines.append(f'      <image:loc>{escape(image_loc)}</image:loc>')
            if title:
                lines.append(f'      <image:title>{escape(title)}</image:title>')
            lines.append('    </image:image>')
        lines.append('  </url>')

    # Core storefront pages (only real routes that exist in the SPA)
    add_url(f'{site}/', now, 'daily', '1.0')
    add_url(f'{site}/shop', now, 'daily', '0.9')

    # Active categories, using the exact query URLs the storefront links to
    seen_categories = set()
    for category in Category.objects.filter(is_active=True).select_related('parent').order_by('name'):
        if category.parent_id:
            path = f'/shop?category={category.id}'
        else:
            path = f'/shop?category__parent={category.id}'
        loc = f'{site}{path}'
        if loc in seen_categories:
            continue
        seen_categories.add(loc)
        add_url(loc, now, 'weekly', '0.7')

    # Active products with product image sitemap entries
    for product in Product.objects.filter(is_active=True).prefetch_related('images').order_by('-updated_at'):
        images = []
        primary = None
        for img in product.images.all():
            if img.image_url:
                primary = img.image_url
                if img.is_primary:
                    break
        if primary:
            images.append((primary, product.name))
        lastmod = product.updated_at.date().isoformat() if product.updated_at else now
        add_url(f'{site}/shop/{product.slug}', lastmod, 'weekly', '0.8', images=images)

    lines.append('</urlset>')
    response = HttpResponse('\n'.join(lines), content_type='application/xml; charset=utf-8')
    response['Cache-Control'] = 'public, max-age=3600'
    return response
