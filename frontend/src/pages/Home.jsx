import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  HiOutlineArrowRight, HiOutlineSparkles, HiOutlineTruck, HiOutlineShieldCheck,
  HiOutlineChatAlt2, HiStar, HiOutlineClock, HiOutlineChevronRight, HiOutlineBadgeCheck,
} from 'react-icons/hi'
import ProductCard from '../components/product/ProductCard'
import CategoryCard from '../components/product/CategoryCard'
import Seo from '../components/seo/Seo'
import { DEFAULT_OG_IMAGE, SITE_URL, organizationRef, websiteRef } from '../utils/seo'

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] },
  }),
}

const HERO_FALLBACK_IMAGES = {
  heel: 'https://res.cloudinary.com/fphi64g1/image/upload/products/nrnpbbjmvnkuulae7rpz',
  bangles: 'https://res.cloudinary.com/fphi64g1/image/upload/products/lqifndapo7pmpgbwunfr',
}

const benefits = [
  { icon: HiOutlineTruck, title: 'Nationwide Delivery', desc: 'Flat PKR 300 shipping across Pakistan' },
  { icon: HiOutlineShieldCheck, title: '50 / 50 Payment', desc: '50% advance, remaining on delivery' },
  { icon: HiOutlineSparkles, title: 'Curated Quality', desc: 'Handpicked pieces for every occasion' },
  { icon: HiOutlineChatAlt2, title: 'Personal Styling', desc: 'Chat with Aria or WhatsApp our team' },
]

const testimonials = [
  { name: 'Sarah M.', role: 'HR’s Hub customer', text: 'Absolutely stunning collection! The quality is unmatched and everything fits like a dream.', rating: 5 },
  { name: 'Jessica K.', role: 'HR’s Hub customer', text: 'I receive compliments every time I wear pieces from HR’s Hub. Truly premium finds.', rating: 5 },
  { name: 'Amanda L.', role: 'HR’s Hub customer', text: 'The most beautiful women’s fashion I have ever owned. Worth every penny!', rating: 5 },
]

const fmt = (n) => Number(n || 0).toLocaleString('en-PK')

export default function Home() {
  const { featured, categories, comingSoon } = useSelector((s) => s.products)
  const catList = Array.isArray(categories) ? categories : []
  const featuredList = featured || []
  const soonList = comingSoon || []

  const totalStyles = catList.reduce((sum, c) => sum + (c.product_count || 0), 0)

  // Hero imagery is driven by real catalog products, with graceful fallbacks.
  const heroHeel = featuredList.find((p) => /heel/i.test(`${p.name} ${p.category_name}`) && p.primary_image)
  const heroBangles = featuredList.find((p) => /bangle|kara|chooda/i.test(`${p.name} ${p.category_name}`) && p.primary_image)

  const heelImg = heroHeel?.primary_image || HERO_FALLBACK_IMAGES.heel
  const banglesImg = heroBangles?.primary_image || HERO_FALLBACK_IMAGES.bangles
  const heelLink = heroHeel ? `/shop/${heroHeel.slug}` : '/shop?search=heel'
  const heelName = heroHeel?.name || 'Cherry Heel'
  const heelCategory = heroHeel?.category_name || 'Heels'
  const heelPrice = heroHeel
    ? (heroHeel.is_coming_soon ? null : fmt(heroHeel.discount_price || heroHeel.price))
    : '7,000'
  const heelIsComing = !!heroHeel?.is_coming_soon

  const sortedCategories = [...catList].sort((a, b) => (b.product_count || 0) - (a.product_count || 0))
  // "Shop by Category" showcases the images assigned to categories themselves.
  // Categories with a custom image come first; if none have been uploaded yet,
  // we still render the highest-count categories with the branded placeholder.
  const categoriesWithImages = sortedCategories.filter((c) => c.image)
  const topCategories = (
    categoriesWithImages.length > 0 ? categoriesWithImages : sortedCategories
  ).slice(0, 8)
  const banglesCategory = catList.find((c) => /bangle/i.test(c.name))
  const banglesLink = banglesCategory ? `/shop?category__parent=${banglesCategory.id}` : '/shop?search=bangle'
  const banglesFrom = featuredList
    .filter((p) => /bangle/i.test(`${p.name} ${p.category_name}`))
    .reduce((min, p) => Math.min(min, Number(p.discount_price || p.price)), Infinity)
  const soonHero = soonList[0]
  const extraSoon = soonList.slice(1, 4)

  return (
    <div className="overflow-hidden">
      <Seo
        title="HR’s Hub – Premium Women’s Fashion Pakistan | Heels, Bangles, Hijabs, Makeup"
        description="Shop premium women’s fashion in Pakistan – heels, handbags, suits, shalwar kameez, bangles, hijabs, jewelry, makeup & accessories. Flat PKR 300 delivery nationwide."
        path="/"
        image={DEFAULT_OG_IMAGE}
        schemas={{
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          '@id': `${SITE_URL}/#webpage`,
          url: `${SITE_URL}/`,
          name: 'HR’s Hub – Premium Women’s Fashion Pakistan',
          description: 'Shop premium women’s fashion in Pakistan – heels, handbags, suits, bangles, hijabs, jewelry, makeup & accessories with nationwide delivery.',
          inLanguage: 'en-PK',
          isPartOf: websiteRef,
          about: organizationRef,
          primaryImageOfPage: { '@type': 'ImageObject', url: DEFAULT_OG_IMAGE, width: 1200, height: 630 },
        }}
      />

      {/* ============================== HERO ============================== */}
      <section className="relative isolate overflow-hidden bg-canvas">
        {/* Warm editorial wash */}
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(196,164,124,0.18),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(110,29,44,0.06),transparent_52%)]"
          aria-hidden="true"
        />
        <div className="pointer-events-none absolute inset-0 bg-noise opacity-[0.025]" aria-hidden="true" />

        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-12">
            {/* Copy */}
            <div className="lg:col-span-6">
              <motion.span
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="inline-flex items-center gap-2.5 rounded-full border border-line bg-surface px-4 py-1.5 text-[9.5px] font-bold uppercase tracking-[0.2em] text-primary-700 shadow-soft sm:text-[10.5px] sm:tracking-[0.22em]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-luxury-gold" />
                Women’s Fashion
                <span className="text-luxury-gold" aria-hidden="true">•</span>
                Curated in Pakistan
              </motion.span>

              <motion.h1
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="mt-6 font-serif text-[3.2rem] font-semibold leading-[0.98] tracking-[-0.015em] text-ink sm:text-[4.3rem] xl:text-[5.4rem]"
              >
                Dress in
                <span className="mt-1 block italic text-primary-600">Style &amp; Grace.</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.18 }}
                className="mt-6 max-w-lg text-[15px] leading-relaxed text-ink-soft sm:text-base"
              >
                Elevated heels, handcrafted bangles, flowing suits and beauty essentials —
                thoughtfully curated for the modern Pakistani woman.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.26 }}
                className="mt-8 flex flex-wrap items-center gap-3 sm:gap-4"
              >
                <Link to="/shop" className="btn-primary group !px-8 !py-4 text-[13.5px]">
                  Shop Collection
                  <HiOutlineArrowRight size={17} className="transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
                <Link to="/shop?is_featured=true" className="btn-outline !px-8 !py-4 text-[13.5px]">
                  Explore Featured
                </Link>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.36 }}
                className="mt-10 grid max-w-lg grid-cols-3 border-t border-line pt-6"
              >
                <div className="pr-3 sm:pr-5">
                  <p className="whitespace-nowrap font-serif text-2xl font-semibold leading-none text-ink sm:text-[2rem]">{totalStyles > 0 ? `${totalStyles}+` : '9+'}</p>
                  <p className="mt-2 text-[9.5px] font-bold uppercase tracking-[0.15em] text-ink-faint sm:text-[10.5px]">Curated Styles</p>
                </div>
                <div className="border-l border-line pl-4 sm:pl-5">
                  <p className="whitespace-nowrap font-serif text-2xl font-semibold leading-none text-ink sm:text-[2rem]">PKR 300</p>
                  <p className="mt-2 text-[9.5px] font-bold uppercase tracking-[0.15em] text-ink-faint sm:text-[10.5px]">Flat Delivery</p>
                </div>
                <div className="border-l border-line pl-4 sm:pl-5">
                  <p className="whitespace-nowrap font-serif text-2xl font-semibold leading-none text-ink sm:text-[2rem]">50/50</p>
                  <p className="mt-2 text-[9.5px] font-bold uppercase tracking-[0.15em] text-ink-faint sm:text-[10.5px]">Easy Payments</p>
                </div>
              </motion.div>
            </div>

            {/* Editorial bento grid — clean, no overlapping text */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6"
            >
              <div className="grid grid-cols-2 gap-4 sm:auto-rows-fr sm:grid-cols-12 sm:gap-5">
                {/* Main signature heel */}
                <Link
                  to={heelLink}
                  className="group relative col-span-2 min-h-[430px] overflow-hidden rounded-2xl border border-line bg-surface-2 shadow-soft transition-shadow duration-500 hover:shadow-card sm:col-span-7 sm:row-span-2 sm:min-h-[520px] lg:min-h-[580px]"
                >
                  <img
                    src={heelImg}
                    alt={heelName}
                    fetchpriority="high"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-[#1C1917]/45 via-[#1C1917]/10 to-transparent" />

                  {/* Crisp cream product tag, fully inside the frame */}
                  <div className="absolute inset-x-4 bottom-4 rounded-xl border border-white/60 bg-[#FFFDF9]/95 p-4 shadow-card backdrop-blur-sm sm:inset-x-5 sm:bottom-5 sm:p-5">
                    <p className="text-[9.5px] font-bold uppercase tracking-[0.22em] text-primary-600 sm:text-[10px]">{heelCategory}</p>
                    <div className="mt-1.5 flex flex-wrap items-end justify-between gap-x-3 gap-y-1">
                      <p className="font-serif text-[1.35rem] font-semibold leading-tight text-ink sm:text-[1.65rem]">{heelName}</p>
                      {heelPrice ? (
                        <span className="whitespace-nowrap text-sm font-bold text-primary-700">PKR {heelPrice}</span>
                      ) : (
                        <span className="whitespace-nowrap rounded-full bg-luxury-gold/25 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-luxury-gold-deep">
                          {heelIsComing ? 'Coming Soon' : 'Signature Pick'}
                        </span>
                      )}
                    </div>
                    <p className="mt-2 inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.16em] text-ink-soft transition-colors group-hover:text-primary-600">
                      Discover the signature heel
                      <HiOutlineArrowRight size={13} className="transition-transform duration-300 group-hover:translate-x-1" />
                    </p>
                  </div>
                </Link>

                {/* Festive bangles secondary card */}
                <Link
                  to={banglesLink}
                  className="group relative col-span-1 min-h-[175px] overflow-hidden rounded-2xl border border-line bg-surface-2 shadow-soft sm:col-span-5"
                >
                  <img
                    src={banglesImg}
                    alt="Festive bangles"
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1C1917]/85 via-[#1C1917]/25 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                    <p className="text-[8.5px] font-bold uppercase tracking-[0.2em] text-luxury-gold-soft sm:text-[10px]">The Festive Edit</p>
                    <p className="mt-1 font-serif text-lg font-semibold leading-tight text-white sm:text-[1.35rem]">Festive Bangles</p>
                    {Number.isFinite(banglesFrom) && (
                      <p className="mt-1 text-[10.5px] font-medium text-white/75 sm:text-xs">From PKR {fmt(banglesFrom)}</p>
                    )}
                  </div>
                </Link>

                {/* Burgundy brand note tile */}
                <div className="col-span-1 flex min-h-[175px] flex-col justify-between gap-4 rounded-2xl border border-primary-700 bg-primary-600 p-4 text-[#FAF7F2] shadow-soft sm:col-span-5 sm:p-5">
                  <HiOutlineSparkles size={19} className="text-luxury-gold" />
                  <div>
                    <p className="font-serif text-[1.05rem] font-semibold leading-snug sm:text-[1.2rem] lg:text-[1.35rem]">
                      Curated with care, delivered nationwide.
                    </p>
                    <p className="mt-2 text-[8.5px] font-semibold uppercase tracking-[0.14em] text-white/65 sm:text-[9.5px] sm:tracking-[0.16em]">
                      Flat PKR 300 · 50/50 Payments
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ========================= BENEFITS STRIP ========================= */}
      <section className="border-y border-line bg-surface">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-4 gap-y-6 px-4 py-8 sm:px-6 lg:grid-cols-4 lg:gap-8 lg:px-8">
          {benefits.map((b, i) => (
            <motion.div
              key={b.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.45, delay: i * 0.07 }}
              className="flex items-center gap-3.5"
            >
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-primary-50 text-primary-600 dark:bg-primary-950/50 dark:text-primary-300">
                <b.icon size={23} />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold text-ink">{b.title}</p>
                <p className="mt-0.5 text-xs leading-snug text-ink-soft">{b.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ========================== CATEGORIES ========================== */}
      {topCategories.length > 0 && (
        <section className="bg-canvas py-16 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.4 }}
              className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end lg:mb-12"
            >
              <motion.div variants={fadeUp}>
                <span className="section-eyebrow"><HiOutlineSparkles size={14} /> Explore the edit</span>
                <h2 className="section-title mt-2.5">Shop by Category</h2>
                <p className="section-subtitle max-w-lg">From statement heels to everyday essentials — find your next favourite.</p>
              </motion.div>
              <motion.div variants={fadeUp} custom={1}>
                <Link to="/shop" className="group inline-flex items-center gap-2 text-sm font-bold text-primary-600 transition-colors hover:text-primary-700 dark:text-primary-400">
                  Browse all products
                  <HiOutlineArrowRight size={17} className="transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </motion.div>
            </motion.div>

            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
              {topCategories.map((cat, i) => (
                <motion.div
                  key={cat.id}
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.15 }}
                  custom={i}
                >
                  <CategoryCard category={cat} />
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* =========================== FEATURED =========================== */}
      <section className="bg-alt py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.4 }}
            className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end lg:mb-12"
          >
            <motion.div variants={fadeUp}>
              <span className="section-eyebrow"><HiOutlineBadgeCheck size={15} /> Handpicked for you</span>
              <h2 className="section-title mt-2.5">Featured Products</h2>
              <p className="section-subtitle max-w-lg">Our most-loved picks — pieces our customers can’t stop talking about.</p>
            </motion.div>
            <motion.div variants={fadeUp} custom={1}>
              <Link to="/shop?is_featured=true" className="btn-soft group">
                View all featured
                <HiOutlineArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </motion.div>
          </motion.div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {featuredList.length > 0
              ? featuredList.slice(0, 8).map((product, i) => (
                  <ProductCard key={product.id} product={product} index={i} />
                ))
              : [1, 2, 3, 4].map((i) => (
                  <div key={i} className="overflow-hidden rounded-[1.75rem] border border-line bg-surface">
                    <div className="skeleton aspect-[4/5] !rounded-none" />
                    <div className="space-y-2.5 p-5">
                      <div className="skeleton h-3 w-1/3" />
                      <div className="skeleton h-4 w-4/5" />
                      <div className="skeleton h-4 w-1/2" />
                    </div>
                  </div>
                ))}
          </div>
        </div>
      </section>

      {/* ======================== FESTIVE PROMO ======================== */}
      <section className="bg-canvas py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="relative grid overflow-hidden rounded-[2rem] bg-[#2A0E14] text-white shadow-card lg:grid-cols-2"
          >
            <div className="pointer-events-none absolute -left-20 -top-24 h-80 w-80 rounded-full bg-primary-600/35 blur-3xl" aria-hidden="true" />
            <div className="pointer-events-none absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-luxury-gold/20 blur-3xl" aria-hidden="true" />
            <div className="pointer-events-none absolute inset-0 bg-noise opacity-[0.05]" aria-hidden="true" />

            <div className="relative z-10 flex flex-col justify-center p-8 sm:p-12 lg:p-16">
              <span className="inline-flex w-fit items-center gap-2 rounded-full border border-luxury-gold/40 bg-luxury-gold/10 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-luxury-gold-soft">
                <HiOutlineSparkles size={13} /> The Festive Edit
              </span>
              <h2 className="mt-5 font-serif text-3xl font-semibold leading-tight sm:text-4xl lg:text-5xl">
                Bangles that tell a<br className="hidden sm:block" /> <span className="italic text-luxury-gold">beautiful story.</span>
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-white/65 sm:text-[15px]">
                Handcrafted velvet, pearl latkans and timeless kundan karas — the finishing touch
                to every festive outfit, from Eid mornings to mehndi nights.
              </p>
              <ul className="mt-6 space-y-2.5 text-sm text-white/75">
                {['Velvet, pearl & kundan detailing', 'Perfect for weddings, Eid & festive nights', 'Delivered nationwide for a flat PKR 300'].map((line) => (
                  <li key={line} className="flex items-center gap-2.5">
                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-luxury-gold/20 text-luxury-gold"><HiOutlineSparkles size={11} /></span>
                    {line}
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link to={banglesLink} className="btn-gold group">
                  Shop Bangles
                  <HiOutlineArrowRight size={17} className="transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
                {Number.isFinite(banglesFrom) && (
                  <span className="rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-semibold text-white/80">
                    From PKR {fmt(banglesFrom)}
                  </span>
                )}
              </div>
            </div>

            <div className="relative min-h-[300px] lg:min-h-[480px]">
              <img
                src={banglesImg}
                alt="Handcrafted festive bangles"
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#2A0E14] via-[#2A0E14]/25 to-transparent lg:via-[#2A0E14]/10" />
              <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#2A0E14]/60 to-transparent lg:hidden" />
              <div className="absolute bottom-6 right-6 hidden items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-xs font-semibold text-white backdrop-blur-md sm:flex">
                <HiOutlineSparkles size={14} className="text-luxury-gold-soft" /> Handcrafted with love
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ========================= COMING SOON ========================= */}
      {soonHero && (
        <section className="bg-alt py-16 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.4 }}
              className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end lg:mb-12"
            >
              <motion.div variants={fadeUp}>
                <span className="section-eyebrow"><HiOutlineClock size={15} /> A sneak peek</span>
                <h2 className="section-title mt-2.5">Coming Soon</h2>
                <p className="section-subtitle max-w-lg">Get ready for our newest arrivals — be the first to know when they drop.</p>
              </motion.div>
              <motion.div variants={fadeUp} custom={1}>
                <Link to="/shop?is_coming_soon=true" className="btn-outline group">
                  See Coming Soon
                  <HiOutlineArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </motion.div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6 }}
              className="grid overflow-hidden rounded-[2.25rem] border border-line bg-surface shadow-soft lg:grid-cols-2"
            >
              <Link to={`/shop/${soonHero.slug}`} className="group relative block min-h-[280px] overflow-hidden bg-surface-2 sm:min-h-[380px]">
                {soonHero.primary_image ? (
                  <img
                    src={soonHero.primary_image}
                    alt={soonHero.name}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                ) : (
                  <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-primary-50 to-surface-2 dark:from-primary-950/40">
                    <span className="font-serif text-5xl text-primary-300">HR</span>
                  </div>
                )}
                <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-luxury-gold px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-luxury-dark shadow-soft">
                  <HiOutlineClock size={13} /> Coming Soon
                </span>
              </Link>

              <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-12">
                <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-primary-600 dark:text-primary-400">
                  {soonHero.category_name || 'New Arrival'}
                </p>
                <h3 className="mt-2 font-serif text-3xl font-semibold leading-tight text-ink sm:text-4xl">
                  {soonHero.name}
                </h3>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-soft sm:text-[15px]">
                  Something beautiful is on its way. This piece is being prepared for launch —
                  message us on WhatsApp and we’ll let you know the moment it’s available to order.
                </p>
                <div className="mt-6 flex items-baseline gap-3">
                  <span className="text-2xl font-bold text-ink">PKR {fmt(soonHero.discount_price || soonHero.price)}</span>
                  <span className="chip !border-luxury-gold/50 !bg-luxury-gold/15 !text-luxury-gold-deep dark:!border-luxury-gold/30 dark:!bg-luxury-gold/10 dark:!text-luxury-gold-soft">Launching soon</span>
                </div>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link to={`/shop/${soonHero.slug}`} className="btn-primary group">
                    View Details
                    <HiOutlineArrowRight size={17} className="transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                  <a
                    href={`https://wa.me/923416275384?text=${encodeURIComponent(`Hi! Please notify me when "${soonHero.name}" is available.`)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-outline"
                  >
                    <HiOutlineChatAlt2 size={18} /> Notify me on WhatsApp
                  </a>
                </div>
              </div>
            </motion.div>

            {extraSoon.length > 0 && (
              <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
                {extraSoon.map((product, i) => (
                  <ProductCard key={product.id} product={product} index={i} />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ========================= TESTIMONIALS ========================= */}
      <section className="relative overflow-hidden bg-canvas py-16 lg:py-24">
        <div className="pointer-events-none absolute left-1/2 top-0 h-64 w-[40rem] -translate-x-1/2 rounded-full bg-primary-200/30 blur-3xl dark:bg-primary-900/20" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.4 }}
            className="mx-auto mb-10 max-w-2xl text-center lg:mb-14"
          >
            <motion.div variants={fadeUp}>
              <span className="section-eyebrow"><HiOutlineSparkles size={14} /> Love notes</span>
              <h2 className="section-title mt-2.5">What Our Customers Say</h2>
              <p className="section-subtitle mx-auto">Real words from the women who wear HR’s Hub every day.</p>
            </motion.div>
          </motion.div>

          <div className="grid gap-5 md:grid-cols-3 lg:gap-6">
            {testimonials.map((t, i) => (
              <motion.figure
                key={t.name}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                custom={i}
                className="group relative flex flex-col rounded-[1.75rem] border border-line bg-surface p-7 shadow-soft transition-all duration-500 hover:-translate-y-1.5 hover:shadow-card lg:p-8"
              >
                <span className="pointer-events-none absolute right-6 top-4 font-serif text-6xl leading-none text-primary-100 transition-colors duration-500 group-hover:text-primary-200 dark:text-primary-950 dark:group-hover:text-primary-900" aria-hidden="true">
                  &ldquo;
                </span>
                <div className="flex gap-1">
                  {Array.from({ length: t.rating }).map((_, j) => (
                    <HiStar key={j} className="text-luxury-gold" size={18} />
                  ))}
                </div>
                <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed text-ink-soft">
                  “{t.text}”
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3 border-t border-line pt-5">
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-gradient-to-br from-primary-500 to-primary-800 font-serif text-base font-bold text-white shadow-soft">
                    {t.name.charAt(0)}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-ink">{t.name}</p>
                    <p className="text-xs text-ink-faint">{t.role}</p>
                  </div>
                </figcaption>
              </motion.figure>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mt-10 flex justify-center"
          >
            <Link to="/shop" className="group inline-flex items-center gap-2 text-sm font-bold text-primary-600 transition-colors hover:text-primary-700 dark:text-primary-400">
              Find your next favourite piece
              <HiOutlineChevronRight size={17} className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
