from datetime import date, datetime, time

from django.db import migrations
from django.utils import timezone

POSTS = [{'slug': 'choosing-the-perfect-heel',
  'title': 'How to Choose the Perfect Heel for Every Occasion',
  'category': 'Heels',
  'date': '2026-11-28',
  'excerpt': 'From long wedding days to busy work mornings — a practical guide to heel height, shape and '
             'comfort so you can step out with confidence.',
  'read_time': '5 min read',
  'is_featured': True,
  'content': '## Start with the occasion, not the height\n'
             '\n'
             'The most beautiful heel is the one you can actually wear. For long wedding and mehndi '
             'celebrations, a block or wedge heel gives you the lift you want while keeping your balance on '
             'marble floors and grassy lawns. For dinners and photographs, a stiletto or kitten heel adds '
             'that fine, elegant line without demanding hours of standing.\n'
             '\n'
             'A simple rule: if you will be on your feet for more than four hours, choose a wider heel base '
             'and a slightly lower height. Your posture — and your photos — will thank you.\n'
             '\n'
             '## Find your everyday height\n'
             '\n'
             'A 2 to 3 inch heel works beautifully for office days, brunches and casual outings. It '
             'elongates the leg without putting strain on the arch, making it the most versatile height in '
             'any wardrobe. Pair a nude or tan block heel with lawn suits and kurtas, and a deeper burgundy '
             'or black pair with evening wear.\n'
             '\n'
             'If you are new to heels, begin with a kitten heel or a low platform. Once you feel steady, '
             'move gradually to taller styles rather than jumping straight into a 4 inch stiletto.\n'
             '\n'
             '## Comfort details that make all the difference\n'
             '\n'
             'Look for cushioned insoles, a softly padded toe box and a slightly textured sole for grip. '
             'Break new heels in at home for an hour or two before wearing them out, and keep a pair of '
             'foldable flats in your bag for the journey home.\n'
             '\n'
             'Sizing matters too: shop for heels in the afternoon when your feet are naturally a little '
             'fuller, and make sure your longest toe has a few millimetres of breathing room.\n'
             '\n'
             '## Matching heels to your outfit\n'
             '\n'
             'Your footwear should either match the tone of your outfit or add one deliberate accent. With '
             'embroidered festive suits, gold or champagne heels echo the detailing; with crisp solid-colour '
             'kurtas, a contrast heel in burgundy or emerald makes the whole look feel considered.\n'
             '\n'
             'Above all, choose the pair that makes you feel poised the moment you put it on. Confidence is '
             'the best finishing touch any heel can give you.'},
 {'slug': 'art-of-stacking-bangles',
  'title': 'The Art of Stacking Bangles: A Festive Styling Guide',
  'category': 'Bangles',
  'date': '2026-11-12',
  'excerpt': 'Learn how to mix glass, metal and kundan bangles to build a stack that feels effortlessly '
             'festive — from everyday elegance to bridal glow.',
  'read_time': '4 min read',
  'is_featured': False,
  'content': '## Build from a base colour\n'
             '\n'
             'A beautiful bangle stack starts with one anchor colour that ties your outfit together. If your '
             'suit is deep red, choose a set of red and gold glass bangles; if it is pastel, layer '
             'champagne, pearl and rose-gold tones for a softer finish.\n'
             '\n'
             'Keeping two or three colours in the mix creates rhythm without looking cluttered. A single '
             'metallic accent — gold or antique silver — elevates even the simplest stack.\n'
             '\n'
             '## Mix textures for depth\n'
             '\n'
             'The secret to a designer-looking stack is variety in texture. Pair slim glass bangles with one '
             'or two broad metal or kundan karas, then add a delicate chooda or a hinged bracelet as a focal '
             'point. The contrast catches the light and makes every piece stand out.\n'
             '\n'
             'For bridal looks, place heavier kundan pieces higher on the arm and let fine glass bangles '
             'fill the wrist. This creates a graceful taper towards your hands and keeps your mehndi '
             'visible.\n'
             '\n'
             '## Everyday bangle styling\n'
             '\n'
             'You do not need an occasion to wear bangles. A thin stack of gold-plated or pearl bangles with '
             'a lawn suit or office kurta feels polished yet understated. Choose lighter colours for daytime '
             'and let a single statement bangle do the talking.\n'
             '\n'
             'When wearing a watch, keep bangles to the opposite wrist or choose a minimal stack so both '
             'pieces have room to breathe.\n'
             '\n'
             '## Care that keeps the shine\n'
             '\n'
             'Glass bangles should be stored separately and slipped on gently over a soft cloth. Metal and '
             'gold-plated pieces last longer when kept away from perfume and moisture — wipe them with a dry '
             'cotton cloth after wearing, and store them in a pouch or box.\n'
             '\n'
             'With a little care, your favourite stacks will stay radiant through every wedding season and '
             'Eid celebration.'},
 {'slug': 'handbags-that-elevate-every-look',
  'title': '5 Handbags That Elevate Every Pakistani Wardrobe',
  'category': 'Handbags',
  'date': '2026-10-30',
  'excerpt': 'The right bag finishes your outfit before anyone notices what you are wearing. Here are the '
             'five shapes worth keeping within reach.',
  'read_time': '4 min read',
  'is_featured': False,
  'content': '## 1. The structured clutch\n'
             '\n'
             'A clean clutch in burgundy, gold or cream is the easiest way to turn a simple kurta or suit '
             'into an evening look. Choose one with a detachable chain so it can slip over your shoulder at '
             'dinners and weddings.\n'
             '\n'
             '## 2. The everyday tote\n'
             '\n'
             'For work, university and daily errands, a roomy tote with a firm base keeps your essentials '
             'organised. Neutral tan, camel and black carry you through every season and pair with both '
             'eastern and western outfits.\n'
             '\n'
             '## 3. The shoulder bag\n'
             '\n'
             'A medium shoulder bag is the perfect balance between hands-free ease and polished style. Pick '
             'a tone that complements your most-worn outfits — warm beige and soft brown work beautifully '
             'with lawn prints and monochrome kurtas.\n'
             '\n'
             '## 4. The statement crossbody\n'
             '\n'
             'For brunches, shopping days and travel, a crossbody keeps your hands free and your essentials '
             'close. A metallic detail, quilted texture or woven strap adds personality without overpowering '
             'your outfit.\n'
             '\n'
             '## 5. The festive potli or sling\n'
             '\n'
             'Embellished potlis and slings are made for Eid, mehndi and wedding events. Keep the rest of '
             'your accessories minimal and let the bag carry the sparkle — a small, intentional touch that '
             'photographs beautifully.'},
 {'slug': 'suits-for-every-season',
  'title': 'Suits for Every Season: Lawn, Silk & Festive Picks',
  'category': 'Suits',
  'date': '2026-10-18',
  'excerpt': 'A capsule guide to choosing, styling and caring for Pakistani suits through summer lawns, '
             'winter silks and festive embroideries.',
  'read_time': '5 min read',
  'is_featured': False,
  'content': '## Summer: breathable lawns and cotton\n'
             '\n'
             'Lightweight lawn and cotton suits are the backbone of a Pakistani summer wardrobe. Choose '
             'breathable fabrics with block prints or delicate embroidery, and keep the colour palette fresh '
             '— ivory, mint, powder blue and soft coral look beautiful in bright daylight.\n'
             '\n'
             'A stitched lawn suit with a chiffon dupatta is easy to dress up for daytime events, while an '
             'unstitched piece lets you tailor the fit exactly to your preference.\n'
             '\n'
             '## Winter: silk, velvet and richer tones\n'
             '\n'
             'When the weather turns cool, silk and jacquard suits bring warmth and a quiet richness. Deep '
             'burgundy, forest green, charcoal and gold-threaded fabrics feel festive without needing heavy '
             'embroidery.\n'
             '\n'
             'Layer with a shawl or woollen dupatta for outdoor evenings, and keep the silhouette tailored '
             'so the heavier fabric falls cleanly.\n'
             '\n'
             '## Festive and bridal-adjacent edits\n'
             '\n'
             'For weddings, Eid and formal dinners, look for hand-worked details — zardozi, sequins, tilla '
             'or delicate resham embroidery — placed on the neckline, cuffs and dupatta border. These '
             'details catch the light while keeping the suit graceful and wearable.\n'
             '\n'
             'Pair festive suits with gold heels and a matching clutch, then let the outfit stay the centre '
             'of attention.\n'
             '\n'
             '## Styling and care tips\n'
             '\n'
             'Always wash lawn and cotton gently, dry in shade and iron on medium heat. Silk and embroidered '
             'pieces are best dry-cleaned; store them folded with acid-free tissue and avoid hanging heavy '
             'embroidered suits for long periods so the fabric does not stretch.\n'
             '\n'
             'A well-cared-for suit stays beautiful for years — and becomes a piece you reach for season '
             'after season.'},
 {'slug': 'jewelry-layering-guide',
  'title': 'Jewelry Layering 101: From Everyday Elegance to Bridal Glow',
  'category': 'Jewelry',
  'date': '2026-10-04',
  'excerpt': 'How to layer necklaces, earrings and rings with balance — so every piece feels intentional, '
             'never crowded.',
  'read_time': '4 min read',
  'is_featured': False,
  'content': '## The rule of one focal point\n'
             '\n'
             'When layering jewelry, choose one hero piece — a statement necklace, oversized earrings or a '
             'bold ring — and let everything else play a supporting role. This balance keeps your look '
             'elevated and camera-ready.\n'
             '\n'
             '## Necklace layering made simple\n'
             '\n'
             'Start with a short choker or collar, add a medium-length chain and finish with a longer '
             'pendant. Mixing widths and metals — say, a fine gold chain with a kundan pendant — adds depth '
             'while a common tone keeps the stack cohesive.\n'
             '\n'
             'With a heavily embroidered neckline, skip the necklace altogether and let your earrings and '
             'maang tikka carry the sparkle.\n'
             '\n'
             '## Everyday to bridal\n'
             '\n'
             'For daytime, a delicate pair of studs and a slim bracelet feel refined with office and casual '
             'wear. For festive events, build a set: matching earrings and a statement ring, then add a '
             'maang tikka or jhoomar for bridal-adjacent occasions.\n'
             '\n'
             'Gold-plated and kundan pieces photograph beautifully under warm lights; keep them tarnish-free '
             'by storing each piece in its own pouch and wearing perfume before putting your jewelry on.'},
 {'slug': 'longwear-makeup-for-pakistani-summers',
  'title': 'Makeup That Lasts Through Pakistani Summers',
  'category': 'Makeup',
  'date': '2026-09-20',
  'excerpt': 'Humidity, heat and long events — here is a simple routine that keeps your base fresh and your '
             'colour true from morning to night.',
  'read_time': '4 min read',
  'is_featured': False,
  'content': '## Prep and prime for staying power\n'
             '\n'
             'Start with a lightweight gel moisturiser and a mattifying primer on the T-zone. In humid '
             'weather, less is more — give each layer a minute to settle before applying the next so your '
             'makeup sits smoothly instead of sliding.\n'
             '\n'
             '## Build a breathable base\n'
             '\n'
             'Choose a long-wear foundation or skin tint that matches your undertone in natural daylight. '
             'Apply thin layers with a damp sponge, then set only the areas that tend to shine with a fine '
             'translucent powder.\n'
             '\n'
             'Keep a blotting paper and compact powder in your bag for quick touch-ups instead of layering '
             'more foundation during the day.\n'
             '\n'
             '## Colour that stays true\n'
             '\n'
             'Cream blush blends naturally on warm skin and holds longer than powder. For lips, a long-wear '
             'matte or a lip stain topped with balm survives tea, dinners and photographs. Choose shades '
             'that complement your outfit — berry, rose and brick tones flatter almost every Pakistani skin '
             'tone.\n'
             '\n'
             'Finish eyes with a smudge-proof mascara and a touch of waterproof liner so the look stays '
             'fresh through long wedding functions.\n'
             '\n'
             '## The evening reset\n'
             '\n'
             'Double cleanse to remove makeup completely, follow with a hydrating toner and a light '
             'moisturiser, and let your skin breathe overnight. Healthy, well-rested skin is the best base '
             'any makeup can have.'}]


def seed_blog_posts(apps, schema_editor):
    BlogPost = apps.get_model('products', 'BlogPost')
    for item in POSTS:
        if BlogPost.objects.filter(slug=item['slug']).exists():
            continue
        published_on = date.fromisoformat(item['date'])
        published_at = timezone.make_aware(datetime.combine(published_on, time(9, 0)))
        BlogPost.objects.create(
            slug=item['slug'],
            title=item['title'],
            category=item['category'],
            excerpt=item['excerpt'],
            content=item['content'],
            read_time=item['read_time'],
            is_featured=item['is_featured'],
            is_published=True,
            published_at=published_at,
        )


def remove_blog_posts(apps, schema_editor):
    BlogPost = apps.get_model('products', 'BlogPost')
    BlogPost.objects.filter(slug__in=[item['slug'] for item in POSTS]).delete()


class Migration(migrations.Migration):

    dependencies = [
        ('products', '0010_blogpost'),
    ]

    operations = [
        migrations.RunPython(seed_blog_posts, remove_blog_posts),
    ]
