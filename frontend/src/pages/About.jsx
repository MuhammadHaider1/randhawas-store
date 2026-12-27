import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useSelector } from 'react-redux'
import {
  HiOutlineArrowRight, HiOutlineSparkles, HiOutlineHeart, HiOutlineTruck,
  HiOutlineShieldCheck, HiOutlineChatAlt2, HiOutlineBadgeCheck, HiOutlineGlobe,
  HiOutlineBookOpen, HiOutlineShoppingBag,
} from 'react-icons/hi'
import Seo from '../components/seo/Seo'
import PageBanner from '../components/layout/PageBanner'
import {
  DEFAULT_OG_IMAGE, absoluteUrl, breadcrumbSchema, organizationRef, websiteRef,
} from '../utils/seo'

const fadeUp = {
  hidden: { opacity: 0, y: 26 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] },
  }),
}

const PILLARS = [
  {
    icon: HiOutlineBadgeCheck,
    title: 'Curated with care',
    text: 'Every heel, bangle, bag and suit is handpicked for quality, finish and wearability — never a random catalogue filler.',
  },
  {
    icon: HiOutlineHeart,
    title: 'Made for real moments',
    text: 'From long wedding days and mehndi nights to office mornings and casual brunches, our edits are chosen to fit your life.',
  },
  {
    icon: HiOutlineTruck,
    title: 'Nationwide, honest delivery',
    text: 'Flat PKR 300 shipping across Pakistan with clear updates on every order, from dispatch to your doorstep.',
  },
  {
    icon: HiOutlineShieldCheck,
    title: 'Simple, secure ordering',
    text: '50% advance via EasyPaisa, JazzCash or bank transfer, with the remaining 50% paid on delivery.',
  },
]

const PREFERRED_BANNER_CATEGORIES = ['Suits', 'Bangles', 'Heels', 'Handbags', 'Jewelry']

function lookupCategory(catList, name) {
  const target = String(name || '').toLowerCase()
  if (!target) return null
  for (const parent of catList) {
    if (String(parent.name || '').toLowerCase() === target) return parent
    const child = (parent.children || []).find(
      (item) => String(item.name || '').toLowerCase() === target,
    )
    if (child && child.image) return child
  }
  return null
}

export default function About() {
  const { categories, siteBanners } = useSelector((s) => s.products)
  const catList = useMemo(() => (Array.isArray(categories) ? categories : []), [categories])
  const aboutBanner = siteBanners?.about || null

  const categoryImages = useMemo(
    () => catList.flatMap((cat) => [
      ...(cat.image ? [{ ...cat, image: cat.image }] : []),
      ...(cat.children || []).filter((child) => child.image),
    ]),
    [catList],
  )

  const bannerImage = useMemo(() => {
    if (aboutBanner?.image) return aboutBanner.image
    for (const name of PREFERRED_BANNER_CATEGORIES) {
      const found = lookupCategory(catList, name)
      if (found?.banner_image) return found.banner_image
      if (found?.image) return found.image
    }
    const firstParent = catList.find((c) => c.banner_image || c.image)
    return firstParent?.banner_image || firstParent?.image || DEFAULT_OG_IMAGE
  }, [catList, aboutBanner])

  const collageImages = categoryImages.slice(0, 2).map((cat) => cat.image)
  const totalStyles = catList.reduce((sum, cat) => sum + (cat.product_count || 0), 0)
  const categoryTiles = catList.filter((cat) => cat.image).slice(0, 6)

  const seoDescription =
    'Discover the story behind HR’s Hub — thoughtfully curated fashion and accessories from Pakistan, handpicked heels, bangles, handbags, suits, jewelry and beauty essentials with nationwide delivery.'
  const seoSchemas = [
    breadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'About Us', path: '/about' },
    ]),
    {
      '@context': 'https://schema.org',
      '@type': 'AboutPage',
      name: 'About HR’s Hub',
      description: seoDescription,
      url: absoluteUrl('/about'),
      isPartOf: websiteRef,
      about: organizationRef,
    },
  ]

  return (
    <div className="overflow-hidden pb-16 lg:pb-24">
      <Seo
        title="About Us – Our Story & Promise | HR’s Hub"
        description={seoDescription}
        path="/about"
        image={bannerImage}
        schemas={seoSchemas}
      />

      <PageBanner
        eyebrow="About Us"
        icon={HiOutlineHeart}
        title={aboutBanner?.title || 'Curated for Modern Pakistanis.'}
        subtitle={aboutBanner?.subtitle || 'HR’s Hub is a small, thoughtful storefront born from a love of beautiful things — handpicked fashion and accessories chosen to make every day feel a little more special.'}
        image={bannerImage}
        imageAlt="HR’s Hub curated collection"
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'About Us' }]}
      >
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/65">
          <span className="inline-flex items-center gap-1.5"><HiOutlineSparkles size={13} className="text-luxury-gold" /> Handpicked in Pakistan</span>
          <span className="inline-flex items-center gap-1.5"><HiOutlineGlobe size={13} className="text-luxury-gold" /> Nationwide delivery</span>
        </div>
      </PageBanner>

      {/* Our story */}
      <section className="bg-canvas py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.25 }}
              variants={fadeUp}
            >
              <span className="section-eyebrow"><HiOutlineSparkles size={14} /> Our story</span>
              <h2 className="section-title mt-2.5">A little store with a big heart.</h2>
              <div className="mt-5 space-y-4 text-sm leading-relaxed text-ink-soft sm:text-[15px]">
                <p>
                  Randhawa’s Store — known to our community as <strong className="font-semibold text-ink">HR’s Hub</strong> —
                  began with one simple idea: that finding beautiful, well-made fashion in Pakistan should feel
                  personal, not overwhelming. Instead of endless aisles, we offer a curated edit.
                </p>
                <p>
                  Each season we handpick heels, handbags, bangles, suits, hijabs, jewelry and beauty essentials — pieces
                  that photograph beautifully, feel comfortable in real life, and work together across occasions.
                  If it does not earn a place in our own wardrobe, it does not make it to yours.
                </p>
                <p>
                  We are proudly Pakistan-based and deliver nationwide. Whether you are dressing for a wedding,
                  a workday or a quiet cup of chai, we are here to help you feel poised and put-together.
                </p>
              </div>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/shop" className="btn-primary !px-7 !py-3.5">
                  Explore the Collection <HiOutlineArrowRight size={16} />
                </Link>
                <Link to="/blog" className="btn-outline !px-7 !py-3.5">
                  <HiOutlineBookOpen size={16} /> Read the Journal
                </Link>
              </div>
              <Link
                to="/journey"
                className="group mt-5 inline-flex items-center gap-2 text-sm font-bold text-primary-600 transition-colors hover:text-primary-700 dark:text-primary-400"
              >
                Meet the founder — read her journey
                <HiOutlineArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="relative"
            >
              <div className="grid grid-cols-2 gap-4">
                <div className="overflow-hidden rounded-[1.75rem] border border-line bg-surface-2 shadow-soft">
                  {collageImages[0] ? (
                    <img
                      src={collageImages[0]}
                      alt="HR’s Hub collection detail"
                      loading="lazy"
                      className="aspect-[3/4] h-full w-full object-cover"
                    />
                  ) : (
                    <div className="aspect-[3/4] w-full bg-gradient-to-br from-primary-700 via-primary-600 to-[#2A0E14]" />
                  )}
                </div>
                <div className="mt-8 space-y-4">
                  <div className="overflow-hidden rounded-[1.75rem] border border-line bg-surface-2 shadow-soft">
                    {collageImages[1] ? (
                      <img
                        src={collageImages[1]}
                        alt="HR’s Hub collection detail"
                        loading="lazy"
                        className="aspect-[3/4] w-full object-cover"
                      />
                    ) : (
                      <div className="aspect-[3/4] w-full bg-gradient-to-br from-luxury-gold/50 via-primary-600 to-[#2A0E14]" />
                    )}
                  </div>
                  <div className="rounded-[1.5rem] border border-line bg-alt p-5">
                    <p className="font-serif text-2xl font-semibold text-ink">Flat PKR 300</p>
                    <p className="mt-1 text-xs font-semibold uppercase tracking-[0.14em] text-ink-faint">
                      Delivery across Pakistan
                    </p>
                  </div>
                </div>
              </div>
              <div className="pointer-events-none absolute -right-10 -top-10 hidden h-40 w-40 rounded-full bg-luxury-gold/25 blur-3xl lg:block" aria-hidden="true" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-line bg-alt">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-4 gap-y-8 px-4 py-10 sm:px-6 lg:grid-cols-4 lg:px-8 lg:py-12">
          {[
            { value: catList.length || '—', label: 'Curated categories' },
            { value: totalStyles || '—', label: 'Pieces in the edit' },
            { value: 'PKR 300', label: 'Flat nationwide delivery' },
            { value: '50 / 50', label: 'Advance & on delivery' },
          ].map((stat, index) => (
            <motion.div
              key={stat.label}
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.4 }}
              custom={index}
              className="text-center"
            >
              <p className="font-serif text-3xl font-semibold text-ink sm:text-4xl">{stat.value}</p>
              <p className="mt-1.5 text-[10.5px] font-bold uppercase tracking-[0.16em] text-ink-faint sm:text-[11.5px]">
                {stat.label}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Pillars */}
      <section className="bg-canvas py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.4 }}
            variants={fadeUp}
            className="mb-10 max-w-2xl lg:mb-12"
          >
            <span className="section-eyebrow"><HiOutlineSparkles size={14} /> What we stand for</span>
            <h2 className="section-title mt-2.5">The HR’s Hub promise</h2>
            <p className="section-subtitle max-w-lg">
              Small-store warmth, thoughtful curation and a shopping experience that respects your time.
            </p>
          </motion.div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {PILLARS.map((pillar, index) => (
              <motion.div
                key={pillar.title}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                custom={index}
                className="group rounded-[1.75rem] border border-line bg-surface p-6 shadow-soft transition-all duration-500 hover:-translate-y-1 hover:shadow-card"
              >
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary-50 text-primary-600 transition-colors duration-300 group-hover:bg-primary-600 group-hover:text-white dark:bg-primary-950/50 dark:text-primary-300">
                  <pillar.icon size={23} />
                </span>
                <h3 className="mt-5 font-serif text-xl font-semibold text-ink">{pillar.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-soft">{pillar.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Category showcase */}
      {categoryTiles.length > 0 && (
        <section className="border-y border-line bg-alt py-16 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.4 }}
              className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end lg:mb-12"
            >
              <motion.div variants={fadeUp}>
                <span className="section-eyebrow"><HiOutlineShoppingBag size={14} /> Find your edit</span>
                <h2 className="section-title mt-2.5">Shop by category</h2>
                <p className="section-subtitle max-w-lg">
                  A quick look at the collections our community loves most.
                </p>
              </motion.div>
              <motion.div variants={fadeUp} custom={1}>
                <Link to="/shop" className="group inline-flex items-center gap-2 text-sm font-bold text-primary-600 transition-colors hover:text-primary-700 dark:text-primary-400">
                  Browse all products
                  <HiOutlineArrowRight size={17} className="transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </motion.div>
            </motion.div>

            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
              {categoryTiles.map((cat, index) => (
                <motion.div
                  key={cat.id}
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.15 }}
                  custom={index}
                >
                  <Link
                    to={`/shop?category__parent=${cat.id}`}
                    className="group relative block aspect-[4/5] overflow-hidden rounded-2xl border border-line bg-surface-2 shadow-soft transition-all duration-500 hover:-translate-y-1 hover:shadow-card"
                  >
                    <img
                      src={cat.image}
                      alt={cat.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.08]"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-4">
                      <h3 className="font-serif text-lg font-semibold leading-tight text-white">{cat.name}</h3>
                      <p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white/65">
                        {cat.product_count || 0} {(cat.product_count || 0) === 1 ? 'style' : 'styles'}
                      </p>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="bg-canvas pt-16 lg:pt-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-[2rem] border border-line bg-[#2A0E14] text-white shadow-card">
            <div className="pointer-events-none absolute -left-20 -top-24 h-80 w-80 rounded-full bg-primary-600/40 blur-3xl" aria-hidden="true" />
            <div className="pointer-events-none absolute -right-16 bottom-0 h-72 w-72 rounded-full bg-luxury-gold/25 blur-3xl" aria-hidden="true" />
            <div className="pointer-events-none absolute inset-0 bg-noise opacity-[0.05]" aria-hidden="true" />
            <div className="relative flex flex-col items-start justify-between gap-6 px-7 py-10 sm:px-10 sm:py-12 md:flex-row md:items-center lg:px-14">
              <div className="max-w-xl">
                <span className="inline-flex items-center gap-2 rounded-full border border-luxury-gold/40 bg-white/[0.07] px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-luxury-gold-soft">
                  <HiOutlineChatAlt2 size={13} className="text-luxury-gold" /> Personal styling
                </span>
                <h2 className="mt-4 font-serif text-3xl font-semibold leading-tight text-white sm:text-4xl">
                  Not sure where to start? We’re happy to help.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-white/65 sm:text-[15px]">
                  Message our team on WhatsApp or chat with Aria in-store for outfit suggestions, sizing help and
                  delivery updates.
                </p>
              </div>
              <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row md:flex-col lg:flex-row">
                <Link to="/shop" className="btn-gold justify-center !px-7 !py-3.5">
                  Shop the Collection <HiOutlineArrowRight size={16} />
                </Link>
                <a
                  href="https://wa.me/923416275384"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-white/[0.06] px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:border-luxury-gold/70 hover:bg-white/[0.12]"
                >
                  <HiOutlineChatAlt2 size={17} className="text-luxury-gold" /> WhatsApp us
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
