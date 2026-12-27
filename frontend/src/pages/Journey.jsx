import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useMotionValue, useSpring } from 'framer-motion'
import {
  HiOutlineArrowRight,
  HiOutlineBadgeCheck,
  HiOutlineBookOpen,
  HiOutlineChatAlt2,
  HiOutlineChevronRight,
  HiOutlineGlobe,
  HiOutlineHeart,
  HiOutlineLightBulb,
  HiOutlineShieldCheck,
  HiOutlineShoppingBag,
  HiOutlineSparkles,
  HiOutlineStar,
} from 'react-icons/hi'
import Seo from '../components/seo/Seo'
import {
  absoluteUrl,
  breadcrumbSchema,
  organizationRef,
  websiteRef,
} from '../utils/seo'

const DREAMER_IMG = '/images/owner-journey/founder-dreamer.jpg'
const BUILDER_IMG = '/images/owner-journey/founder-builder.jpg'
const AMBITION_IMG = '/images/owner-journey/founder-ambition.jpg'

const HERO_SLIDES = [
  {
    image: DREAMER_IMG,
    alt: 'Draped mustard-gold and navy fabric with sunglasses against a soft sunset sky',
    kicker: '01 — The Dreamer',
    title: 'Eyes on the sky.',
    caption: 'A heart full of ideas.',
  },
  {
    image: BUILDER_IMG,
    alt: 'Founder Hira Randhawa in a navy abaya and dusty-pink hijab taking a mirror photo inside a handbag boutique',
    kicker: '02 — The Builder',
    title: 'She showed up.',
    caption: 'Every single day.',
  },
  {
    image: AMBITION_IMG,
    alt: 'Hira Randhawa seated on a stone bench in a sunlit courtyard wearing a navy abaya and royal-blue hijab beside a tan handbag',
    kicker: '03 — The Achiever',
    title: '21 and getting started.',
    caption: 'Big dreams, real steps.',
  },
]

function HeroGallery() {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const touchStart = useRef(null)
  const total = HERO_SLIDES.length

  // Follow the cursor so the photos themselves tilt in 3D on desktop.
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const tiltY = useSpring(pointerX, { stiffness: 140, damping: 20, mass: 0.35 })
  const tiltX = useSpring(pointerY, { stiffness: 140, damping: 20, mass: 0.35 })

  const handlePointerMove = (event) => {
    if (event.pointerType !== 'mouse') return
    const rect = event.currentTarget.getBoundingClientRect()
    const px = (event.clientX - rect.left) / rect.width - 0.5
    const py = (event.clientY - rect.top) / rect.height - 0.5
    pointerX.set(px * 18)
    pointerY.set(-py * 12)
  }

  const handlePointerLeave = () => {
    pointerX.set(0)
    pointerY.set(0)
    setPaused(false)
  }

  const go = useCallback(
    (direction) => {
      setActive((current) => (current + direction + total) % total)
    },
    [total],
  )

  useEffect(() => {
    if (paused) return undefined
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return undefined
    }
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % total)
    }, 3600)
    return () => window.clearInterval(timer)
  }, [paused, total])

  const handleTouchStart = (event) => {
    touchStart.current = event.touches[0].clientX
  }

  const handleTouchEnd = (event) => {
    if (touchStart.current === null) return
    const delta = event.changedTouches[0].clientX - touchStart.current
    if (Math.abs(delta) > 42) go(delta > 0 ? -1 : 1)
    touchStart.current = null
  }

  return (
    <div
      className="relative mx-auto w-full max-w-[500px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      {/* Warm depth glow and a static gold frame — the photo cards carry the motion */}
      <div
        className="pointer-events-none absolute inset-x-8 top-1/2 h-[70%] -translate-y-1/2 rounded-[2.5rem] bg-luxury-gold/15 blur-3xl"
        aria-hidden="true"
      />
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden="true">
        <div className="h-[80%] w-[70%] rounded-[2.5rem] border border-luxury-gold/20" />
      </div>
      <motion.span
        className="pointer-events-none absolute right-1 top-1 z-40 hidden items-center gap-1.5 rounded-full border border-luxury-gold/35 bg-[#1C1917]/75 px-3 py-1.5 text-[8.5px] font-bold uppercase tracking-[0.2em] text-luxury-gold-soft shadow-card backdrop-blur-md sm:inline-flex"
        animate={{ y: [0, -7, 0] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
        aria-hidden="true"
      >
        <HiOutlineSparkles size={12} className="text-luxury-gold" /> 3 frames · 1 dream
      </motion.span>

      {/* 3D coverflow stage */}
      <motion.div
        className="relative h-[430px] touch-pan-y sm:h-[560px] lg:h-[540px] xl:h-[600px]"
        style={{ perspective: '1400px' }}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        <motion.div
          className="absolute inset-0 flex items-center justify-center"
          style={{
            transformStyle: 'preserve-3d',
            rotateX: tiltX,
            rotateY: tiltY,
          }}
        >
          {HERO_SLIDES.map((slide, index) => {
            const offset = (index - active + total) % total
            const position = offset === 0 ? 0 : offset === 1 ? 1 : -1
            const isActive = position === 0

            return (
              <motion.div
                key={slide.kicker}
                initial={false}
                animate={{
                  x: `${position * 39}%`,
                  y: position === 0 ? 0 : 16,
                  rotateY: position * -25,
                  scale: isActive ? 1 : 0.8,
                  opacity: isActive ? 1 : 0.62,
                }}
                whileHover={isActive ? { scale: 1.015 } : { opacity: 0.82, scale: 0.82 }}
                transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                onClick={() => !isActive && setActive(index)}
                className={`absolute aspect-[9/16] w-[64%] sm:w-[62%] ${
                  isActive ? 'cursor-default' : 'cursor-pointer'
                }`}
                style={{
                  zIndex: isActive ? 30 : position === 1 ? 20 : 10,
                  transformStyle: 'preserve-3d',
                  backfaceVisibility: 'hidden',
                }}
                aria-hidden={!isActive}
              >
                {/* The whole photo card floats and tilts in 3D — border and photo move together */}
                <motion.figure
                  animate={{
                    y: isActive ? [0, -15, 0] : [0, -7, 0],
                    rotateZ: isActive ? [-2.6, 2.6, -2.6] : position * 2.4,
                    rotateY: isActive ? [-6, 6, -6] : 0,
                  }}
                  transition={{
                    duration: isActive ? 4.8 : 6.2,
                    repeat: Infinity,
                    ease: 'easeInOut',
                    delay: index * 0.35,
                  }}
                  className={`relative h-full w-full overflow-hidden rounded-[1.75rem] border bg-white/5 shadow-card ${
                    isActive ? 'border-luxury-gold/55' : 'border-white/10'
                  }`}
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  {/* Inside the frame, the photo keeps a slow Ken Burns pan and zoom */}
                  <motion.img
                    src={slide.image}
                    alt={slide.alt}
                    fetchPriority="high"
                    draggable={false}
                    className="h-full w-full select-none object-cover object-center"
                    animate={
                      isActive
                        ? {
                            scale: [1.08, 1.22, 1.08],
                            x: ['-3.5%', '3.5%', '-3.5%'],
                            y: ['-1.5%', '1.5%', '-1.5%'],
                          }
                        : {
                            scale: [1.08, 1.03, 1.08],
                            x: position * 3 + '%',
                          }
                    }
                    transition={{
                      duration: isActive ? 7 : 8,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  />
                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1C1917]/90 via-[#1C1917]/15 to-transparent"
                    aria-hidden="true"
                  />
                  {isActive && (
                    <motion.figcaption
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: 0.22, ease: 'easeOut' }}
                      className="absolute inset-x-0 bottom-0 p-4 sm:p-6"
                    >
                      <span className="text-[8.5px] font-bold uppercase tracking-[0.22em] text-luxury-gold sm:text-[9.5px] sm:tracking-[0.24em]">
                        {slide.kicker}
                      </span>
                      <p className="mt-1.5 font-serif text-xl font-semibold leading-tight text-white sm:text-2xl">
                        {slide.title}
                      </p>
                      <p className="mt-1 text-[11px] leading-snug text-white/65 sm:text-xs">
                        {slide.caption}
                      </p>
                    </motion.figcaption>
                  )}
                  {isActive && (
                    <span className="pointer-events-none absolute right-4 top-4 rounded-full border border-white/25 bg-[#1C1917]/45 px-2.5 py-1 text-[8.5px] font-bold uppercase tracking-[0.18em] text-white/80 backdrop-blur-sm">
                      {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
                    </span>
                  )}
                </motion.figure>
              </motion.div>
            )
          })}
        </motion.div>
      </motion.div>

      {/* Slide controls */}
      <div className="relative mt-4 flex items-center justify-center gap-4 sm:mt-5">
        <button
          type="button"
          onClick={() => go(-1)}
          aria-label="Previous journey photo"
          className="grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-white/[0.06] text-white backdrop-blur-sm transition-colors hover:border-luxury-gold/70 hover:bg-white/[0.12] focus:outline-none focus-visible:ring-2 focus-visible:ring-luxury-gold"
        >
          <HiOutlineChevronRight size={18} className="rotate-180" aria-hidden="true" />
        </button>
        <div className="flex items-center gap-2">
          {HERO_SLIDES.map((slide, index) => (
            <button
              key={slide.kicker}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`Show ${slide.kicker}`}
              aria-current={index === active ? 'true' : undefined}
              className={`h-1.5 rounded-full transition-all duration-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-luxury-gold ${
                index === active ? 'w-8 bg-luxury-gold' : 'w-2.5 bg-white/25 hover:bg-white/50'
              }`}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => go(1)}
          aria-label="Next journey photo"
          className="grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-white/[0.06] text-white backdrop-blur-sm transition-colors hover:border-luxury-gold/70 hover:bg-white/[0.12] focus:outline-none focus-visible:ring-2 focus-visible:ring-luxury-gold"
        >
          <HiOutlineChevronRight size={18} aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

const fadeUp = {
  hidden: { opacity: 0, y: 26 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] },
  }),
}

const beliefContainer = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.12, delayChildren: 0.08 },
  },
}

const beliefCard = {
  hidden: { opacity: 0, y: 44, scale: 0.94, rotateX: 10 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    rotateX: 0,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
  },
}

const RIBBON_WORDS = [
  'Dream big',
  'Start small',
  'Stay honest',
  'Keep going',
  'Lift others',
  'Begin again',
]

const BAND_FACTS = [
  { value: '100%', label: 'Handpicked edits' },
  { value: 'PKR 300', label: 'Flat nationwide delivery' },
  { value: '50 / 50', label: 'Advance & on delivery' },
  { value: 'Every order', label: 'Packed with personal care' },
]

const CHAPTERS = [
  {
    number: '01',
    icon: HiOutlineLightBulb,
    title: 'The Spark',
    text: 'It began with a feeling: that getting dressed should be a small celebration, not a chore. A love for beautiful details grew into a notebook of ideas — and a quiet question. What if shopping in Pakistan could feel this personal?',
  },
  {
    number: '02',
    icon: HiOutlineShoppingBag,
    title: 'The First Step',
    text: 'There was no big team or shiny office in the beginning. Just Hira, a clear point of view and the courage to start. She chose every piece by hand, asking one simple question before saying yes: would I wear this myself?',
  },
  {
    number: '03',
    icon: HiOutlineHeart,
    title: 'The Work',
    text: 'She learned by doing — photographing each piece, packing each order, listening to what customers loved and what they wanted next. Every parcel that left her hands carried more than a product; it carried a promise to care.',
  },
  {
    number: '04',
    icon: HiOutlineBadgeCheck,
    title: 'The Promise',
    text: 'HR’s Hub grew around honest curation, clear prices and real conversation. Flat PKR 300 delivery across Pakistan, a simple 50/50 payment option, and a team that still answers messages as if they came from a friend.',
  },
  {
    number: '05',
    icon: HiOutlineSparkles,
    title: 'The Next Chapter',
    text: 'The dream is still growing, but the heart stays the same: stay close to the women you serve, keep raising the standard, and never forget that every big journey begins with one small, brave step.',
  },
]

const BELIEFS = [
  {
    number: '01',
    icon: HiOutlineStar,
    title: 'Taste over trends',
    text: 'We choose pieces for how they feel, how they finish and how long they stay loved — not simply for what is loudest this season.',
  },
  {
    number: '02',
    icon: HiOutlineShieldCheck,
    title: 'Trust is the real luxury',
    text: 'Honest descriptions, clear prices and simple payments. Fifty percent advance, the rest on delivery — no surprises at your door.',
  },
  {
    number: '03',
    icon: HiOutlineHeart,
    title: 'Beauty in the everyday',
    text: 'From a workday heel to a wedding bangle, small beautiful details can change the way a whole day feels.',
  },
  {
    number: '04',
    icon: HiOutlineSparkles,
    title: 'Courage to begin',
    text: 'You do not need to know the whole road. You only need a reason to start — and the willingness to keep showing up.',
  },
]

export default function Journey() {
  const seoDescription =
    'Meet Hira Randhawa — the 21-year-old founder and brand owner of HR’s Hub — and read the motivational journey behind Randhawa’s Store, from a quiet dream to a curated fashion storefront serving Pakistan.'
  const seoSchemas = [
    breadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Our Journey', path: '/journey' },
    ]),
    {
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      name: 'The Brand Owner’s Journey – Hira Randhawa | HR’s Hub',
      description: seoDescription,
      url: absoluteUrl('/journey'),
      isPartOf: websiteRef,
      about: organizationRef,
      mainEntity: {
        '@type': 'Person',
        name: 'Hira Randhawa',
        jobTitle: 'Founder & Brand Owner',
        worksFor: organizationRef,
        image: absoluteUrl(BUILDER_IMG),
      },
      primaryImageOfPage: {
        '@type': 'ImageObject',
        url: absoluteUrl(DREAMER_IMG),
      },
    },
  ]

  return (
    <div className="overflow-hidden pb-16 lg:pb-24">
      <Seo
        title="The Brand Owner’s Journey – Hira Randhawa | HR’s Hub"
        description={seoDescription}
        path="/journey"
        image={DREAMER_IMG}
        schemas={seoSchemas}
      />

      {/* ============================== HERO ============================== */}
      <section className="relative isolate overflow-hidden border-b border-line bg-[#1C1917] text-[#FAF7F2]">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(196,164,124,0.26),transparent_55%),radial-gradient(ellipse_at_bottom_right,rgba(110,29,44,0.6),transparent_62%)]"
          aria-hidden="true"
        />
        <div className="pointer-events-none absolute inset-0 bg-noise opacity-[0.05]" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-24 top-16 h-96 w-96 rounded-full bg-luxury-gold/15 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-primary-600/25 blur-3xl" aria-hidden="true" />
        <div
          className="pointer-events-none absolute left-1/2 top-10 hidden h-64 w-96 -translate-x-1/2 pattern-dots opacity-20 [mask-image:radial-gradient(circle_at_center,black,transparent_72%)] lg:block"
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-7xl px-4 pb-14 pt-8 sm:px-6 sm:pb-16 sm:pt-10 lg:px-8 lg:pb-24 lg:pt-12">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-white/55"
          >
            <Link to="/" className="transition-colors hover:text-white">Home</Link>
            <HiOutlineChevronRight size={12} className="text-luxury-gold/70" aria-hidden="true" />
            <span className="text-luxury-gold-soft">Our Journey</span>
          </nav>

          <div className="mt-7 grid items-center gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-14">
            {/* Copy */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-luxury-gold/40 bg-white/[0.07] px-3.5 py-1.5 text-[9.5px] font-bold uppercase tracking-[0.24em] text-luxury-gold-soft backdrop-blur-sm sm:text-[10.5px]">
                <HiOutlineSparkles size={13} className="text-luxury-gold" aria-hidden="true" />
                The Brand Owner’s Journey
              </span>

              <h1 className="mt-5 font-serif text-[3rem] font-semibold leading-[0.98] tracking-[-0.015em] text-white sm:text-[3.8rem] xl:text-[4.6rem]">
                She dreamed it.
                <span className="mt-1 block italic text-luxury-gold-soft">Then she built it.</span>
              </h1>

              <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-white/70 sm:text-base">
                At 21, <strong className="font-semibold text-white">Hira Randhawa</strong> is proof that you
                do not need decades of experience to begin — just heart, hustle and a dream you refuse to
                give up on. This is the story behind <strong className="font-semibold text-white">HR’s Hub</strong>,
                from a notebook of ideas to a curated storefront trusted across Pakistan.
              </p>

              <p className="mt-4 max-w-xl border-l-2 border-luxury-gold/60 pl-4 font-serif text-lg italic leading-snug text-white/65">
                “If it does not earn a place in our own wardrobe, it does not make it to yours.”
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link to="/shop" className="btn-gold !px-7 !py-3.5">
                  Shop the Collection <HiOutlineArrowRight size={16} />
                </Link>
                <Link
                  to="/blog"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-white/[0.06] px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:border-luxury-gold/70 hover:bg-white/[0.12]"
                >
                  <HiOutlineBookOpen size={16} className="text-luxury-gold" /> Read the Journal
                </Link>
              </div>

              <div className="mt-9 flex items-center gap-3.5 border-t border-white/10 pt-6">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-luxury-gold/50 bg-luxury-gold/10 font-serif text-base font-semibold text-luxury-gold-soft">
                  HR
                </span>
                <div>
                  <p className="font-serif text-lg font-semibold leading-none text-white">Hira Randhawa</p>
                  <p className="mt-1.5 text-[9.5px] font-bold uppercase tracking-[0.2em] text-white/45 sm:text-[10px]">
                    21 · Founder &amp; Brand Owner · HR’s Hub
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Three owner portraits in a sliding 3D coverflow — dreamer, builder, achiever */}
            <HeroGallery />
          </div>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-luxury-gold/60 to-transparent" aria-hidden="true" />
      </section>

      {/* ============================== RIBBON ============================== */}
      <div className="relative overflow-hidden border-b border-line bg-alt py-3.5" aria-label="Words she lives by">
        <div className="marquee-wrap mask-fade-x flex">
          <div className="flex w-max animate-marquee items-center">
            {[0, 1].map((pass) => (
              <div key={pass} className="flex items-center" aria-hidden={pass === 1}>
                {RIBBON_WORDS.map((word) => (
                  <span
                    key={`${pass}-${word}`}
                    className="flex items-center whitespace-nowrap px-4 font-serif text-lg italic text-ink-soft sm:px-6 sm:text-xl"
                  >
                    {word}
                    <span className="ml-4 text-xs not-italic text-luxury-gold sm:ml-6" aria-hidden="true">✦</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ============================== STORY ============================== */}
      <section className="relative overflow-hidden bg-canvas py-16 lg:py-24">
        <div className="pointer-events-none absolute inset-0 bg-noise opacity-[0.02]" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-16">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.25 }}
              variants={fadeUp}
            >
              <span className="section-eyebrow">
                <HiOutlineSparkles size={14} /> The story behind the storefront
              </span>
              <h2 className="section-title mt-2.5">A small beginning with a very big heart.</h2>

              <div className="mt-5 space-y-4 text-sm leading-relaxed text-ink-soft sm:text-[15px]">
                <p>
                  Before the brand name, the packaging or the first online order, there was simply a girl who
                  loved beautiful things — the weight of a good handbag, the glint of a bangle, a heel that
                  made you stand a little taller. To Hira, style was never shallow. It was a way of saying,{' '}
                  <em className="font-serif text-base not-italic text-ink">“I am here, and I care about the details.”</em>
                </p>
                <p>
                  So she began. Not with a big budget or a perfect plan, but with a notebook of ideas, an eye
                  for pieces that felt special, and the belief that women in Pakistan deserved a shopping
                  experience that felt personal. Each pick was something she would wear herself. Each parcel
                  was packed as if it were a gift for a friend.
                </p>
                <p>
                  The journey had its quiet days and its learning curves. But every message from a customer
                  who felt confident in her purchase reminded Hira why she started. That is the heart behind
                  HR’s Hub — a storefront that is as much about how you feel when you open the box as what is
                  inside it.
                </p>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link to="/about" className="btn-primary !px-7 !py-3.5">
                  Discover the brand <HiOutlineArrowRight size={16} />
                </Link>
                <Link
                  to="/blog"
                  className="group inline-flex items-center gap-2 text-sm font-bold text-primary-600 transition-colors hover:text-primary-700 dark:text-primary-400"
                >
                  Read the Style Journal
                  <HiOutlineArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="relative"
            >
              <div className="relative overflow-hidden rounded-[2rem] border border-line bg-[#1C1917] p-7 text-white shadow-card sm:p-9 lg:p-10">
                <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-luxury-gold/20 blur-3xl" aria-hidden="true" />
                <div className="pointer-events-none absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-primary-600/35 blur-3xl" aria-hidden="true" />
                <div className="pointer-events-none absolute inset-0 bg-noise opacity-[0.05]" aria-hidden="true" />

                <div className="relative">
                  <span className="block font-serif text-6xl leading-none text-luxury-gold/70" aria-hidden="true">“</span>
                  <p className="-mt-2 text-[10px] font-bold uppercase tracking-[0.24em] text-luxury-gold">
                    A note from the founder
                  </p>
                  <blockquote className="mt-4 font-serif text-[1.55rem] font-medium leading-[1.32] text-white/95 sm:text-[1.75rem]">
                    “I’m 21, and I’m still learning as I go. I didn’t have everything figured out — I had a
                    feeling for beauty, a love for people, and the courage to take the first step. Some days
                    that was enough, and some days it had to be.”
                  </blockquote>
                  <p className="mt-5 text-sm leading-relaxed text-white/60">
                    “I wanted to build a place where every woman could find something that made her feel
                    seen. That is still the reason behind every box we send — and I hope my story reminds
                    you that you don’t have to wait to feel ready.”
                  </p>

                  <div className="mt-7 flex items-center justify-between gap-4 border-t border-white/10 pt-5">
                    <div>
                      <p className="font-serif text-xl font-semibold text-white">Hira</p>
                      <p className="mt-0.5 text-[9.5px] font-bold uppercase tracking-[0.18em] text-white/40">
                        Founder &amp; Brand Owner
                      </p>
                    </div>
                    <span className="grid h-11 w-11 place-items-center rounded-full border border-luxury-gold/40 bg-luxury-gold/10 text-luxury-gold">
                      <HiOutlineHeart size={20} aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                {['Handpicked by hand', 'Packed like a gift', 'Delivered with care'].map((line) => (
                  <div
                    key={line}
                    className="flex items-center gap-2 rounded-2xl border border-line bg-surface px-4 py-3 text-[11px] font-semibold leading-snug text-ink-soft shadow-soft"
                  >
                    <HiOutlineBadgeCheck size={16} className="shrink-0 text-primary-600" aria-hidden="true" />
                    {line}
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ============================== MEET HIRA ============================== */}
      <section className="border-y border-line bg-alt py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
            <motion.figure
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="relative mx-auto w-full max-w-[420px] lg:max-w-[470px]"
            >
              <div
                className="pointer-events-none absolute -left-4 -top-4 h-[calc(100%-1rem)] w-[calc(100%-1rem)] rounded-[2rem] border border-luxury-gold/45"
                aria-hidden="true"
              />
              <div className="relative overflow-hidden rounded-[2rem] border border-line bg-surface-2 shadow-card">
                <img
                  src={AMBITION_IMG}
                  alt="Hira Randhawa, founder of HR’s Hub, seated on a stone bench in a sunlit courtyard wearing a navy abaya and royal-blue hijab beside a tan handbag"
                  loading="lazy"
                  className="aspect-[9/16] w-full object-cover object-center"
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1C1917]/85 via-[#1C1917]/10 to-transparent"
                  aria-hidden="true"
                />
                <figcaption className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
                  <span className="text-[9px] font-bold uppercase tracking-[0.24em] text-luxury-gold">
                    Hira Randhawa
                  </span>
                  <p className="mt-1.5 font-serif text-2xl font-semibold leading-tight text-white sm:text-3xl">
                    21. Dreamer. Founder.
                  </p>
                  <p className="mt-1 text-xs leading-snug text-white/65">
                    Still learning. Still growing. Just getting started.
                  </p>
                </figcaption>
              </div>

              <div className="absolute -right-5 top-7 hidden rounded-2xl border border-luxury-gold/40 bg-canvas px-5 py-4 text-center shadow-card sm:block">
                <p className="font-serif text-3xl font-semibold leading-none text-primary-600">21</p>
                <p className="mt-2 text-[8.5px] font-bold uppercase leading-relaxed tracking-[0.18em] text-ink-faint">
                  Years young<br />Dreaming big
                </p>
              </div>
            </motion.figure>

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              variants={fadeUp}
            >
              <span className="section-eyebrow">
                <HiOutlineSparkles size={14} /> My journey, in my own words
              </span>
              <h2 className="section-title mt-2.5">21 years old. Big dreams. Already building.</h2>

              <div className="mt-5 space-y-4 text-sm leading-relaxed text-ink-soft sm:text-[15px]">
                <p>
                  <strong className="font-semibold text-ink">Salaam, I’m Hira Randhawa</strong> — a 21-year-old
                  girl from Pakistan with a heart full of dreams and a storefront full of beautiful things.
                  HR’s Hub is my dream taking shape in real time: every pick, every parcel and every happy
                  message is a piece of a future I’m working for.
                </p>
                <p>
                  I’m still learning, still growing and still chasing every goal I write down. And if there
                  is one thing I want you to take from my journey, it is this:{' '}
                  <strong className="font-semibold text-ink">you don’t have to wait until you feel ready.</strong>{' '}
                  Your age, your starting point or your doubts are never bigger than your belief in yourself.
                </p>
                <p>
                  To every girl out there with a quiet dream — start small, stay consistent and trust the
                  girl who keeps showing up. I’m only 21, and I’m just getting started. So are you.
                </p>
              </div>

              <div className="mt-7 grid grid-cols-3 gap-3 sm:gap-4">
                {[
                  { value: '21', label: 'Years young' },
                  { value: '1', label: 'Dream in motion' },
                  { value: '∞', label: 'Goals ahead' },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-2xl border border-line bg-surface px-3 py-4 text-center shadow-soft sm:px-4"
                  >
                    <p className="font-serif text-2xl font-semibold leading-none text-primary-600 sm:text-3xl">
                      {item.value}
                    </p>
                    <p className="mt-2 text-[8.5px] font-bold uppercase leading-relaxed tracking-[0.16em] text-ink-faint sm:text-[9.5px]">
                      {item.label}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a href="#chapters" className="btn-primary !px-7 !py-3.5">
                  Read the chapters <HiOutlineArrowRight size={16} className="rotate-90" />
                </a>
                <Link to="/shop" className="btn-outline !px-7 !py-3.5">
                  Explore the Collection
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ============================== BAND ============================== */}
      <section className="border-y border-line bg-canvas">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-4 gap-y-8 px-4 py-10 sm:px-6 lg:grid-cols-4 lg:px-8 lg:py-12">
          {BAND_FACTS.map((fact, index) => (
            <motion.div
              key={fact.label}
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.4 }}
              custom={index}
              className="text-center"
            >
              <p className="font-serif text-2xl font-semibold text-ink sm:text-4xl">{fact.value}</p>
              <p className="mt-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-faint sm:text-[11.5px]">
                {fact.label}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ============================== CHAPTERS ============================== */}
      <section id="chapters" className="relative scroll-mt-24 overflow-hidden bg-canvas py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.4 }}
            variants={fadeUp}
            className="mx-auto max-w-2xl text-center"
          >
            <span className="section-eyebrow justify-center">
              <HiOutlineSparkles size={14} /> The chapters so far
            </span>
            <h2 className="section-title mt-2.5">Dream. Begin. Refine. Keep going.</h2>
            <p className="section-subtitle mx-auto max-w-xl">
              No overnight success stories. Just a dream, a lot of heart, and one brave step after another.
            </p>
          </motion.div>

          <div className="relative mx-auto mt-12 max-w-4xl lg:mt-16">
            <div
              className="absolute left-[22px] top-3 hidden h-[calc(100%-1.5rem)] w-px bg-gradient-to-b from-luxury-gold/70 via-line to-transparent sm:block"
              aria-hidden="true"
            />

            <ol className="space-y-5 sm:space-y-6">
              {CHAPTERS.map((chapter, index) => (
                <motion.li
                  key={chapter.number}
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.2 }}
                  custom={index}
                  className="relative sm:pl-16"
                >
                  <span
                    className="absolute left-0 top-6 hidden h-11 w-11 place-items-center rounded-full border border-luxury-gold/50 bg-canvas font-serif text-sm font-semibold text-primary-600 shadow-soft sm:grid"
                    aria-hidden="true"
                  >
                    {chapter.number}
                  </span>

                  <div className="group rounded-[1.5rem] border border-line bg-surface p-6 shadow-soft transition-all duration-500 hover:-translate-y-0.5 hover:shadow-card sm:p-7">
                    <div className="flex items-center gap-4">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-primary-50 text-primary-600 transition-colors duration-300 group-hover:bg-primary-600 group-hover:text-white dark:bg-primary-950/50 dark:text-primary-300">
                        <chapter.icon size={21} aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-[9.5px] font-bold uppercase tracking-[0.22em] text-luxury-gold-deep">
                          Chapter {chapter.number}
                        </p>
                        <h3 className="mt-0.5 font-serif text-2xl font-semibold text-ink">{chapter.title}</h3>
                      </div>
                    </div>
                    <p className="mt-4 text-sm leading-relaxed text-ink-soft sm:text-[15px]">{chapter.text}</p>
                  </div>
                </motion.li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ============================== BELIEFS ============================== */}
      <section id="beliefs" className="border-y border-line bg-alt py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end lg:mb-12">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.4 }}
              variants={fadeUp}
              className="max-w-xl"
            >
              <span className="section-eyebrow">
                <HiOutlineSparkles size={14} /> What she believes
              </span>
              <h2 className="section-title mt-2.5">The beliefs that keep the dream alive.</h2>
            </motion.div>
            <motion.p
              variants={fadeUp}
              custom={1}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.4 }}
              className="max-w-sm text-sm leading-relaxed text-ink-soft sm:text-right"
            >
              Four quiet promises shape every edit, every parcel and every conversation at HR’s Hub.
            </motion.p>
          </div>

          <motion.div
            variants={beliefContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6"
            style={{ perspective: 1200 }}
          >
            {BELIEFS.map((belief) => (
              <motion.article
                key={belief.title}
                variants={beliefCard}
                whileHover={{ y: -10, scale: 1.02 }}
                className="group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-line bg-surface p-6 shadow-soft transition-colors duration-500 hover:border-luxury-gold/60 hover:shadow-card sm:p-7"
                style={{ transformStyle: 'preserve-3d' }}
              >
                {/* Animated top accent and hover glow */}
                <span
                  className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-luxury-gold/0 via-luxury-gold to-primary-600/0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                  aria-hidden="true"
                />
                <span
                  className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-luxury-gold/15 blur-2xl transition-all duration-700 group-hover:scale-150 group-hover:bg-luxury-gold/25"
                  aria-hidden="true"
                />
                <span
                  className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-[1100ms] ease-out group-hover:translate-x-full dark:via-white/5"
                  aria-hidden="true"
                />

                <div className="relative flex items-start justify-between gap-3">
                  <motion.span
                    whileHover={{ rotate: -8, scale: 1.08 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 16 }}
                    className="grid h-12 w-12 place-items-center rounded-2xl bg-primary-50 text-primary-600 shadow-sm transition-colors duration-300 group-hover:bg-primary-600 group-hover:text-white dark:bg-primary-950/50 dark:text-primary-300"
                  >
                    <belief.icon size={23} aria-hidden="true" />
                  </motion.span>
                  <span
                    className="pointer-events-none select-none font-serif text-5xl font-semibold leading-none text-luxury-gold/25 transition-all duration-500 group-hover:-translate-y-1 group-hover:text-luxury-gold/50"
                    aria-hidden="true"
                  >
                    {belief.number}
                  </span>
                </div>

                <h3 className="relative mt-6 font-serif text-xl font-semibold leading-snug text-ink">{belief.title}</h3>
                <p className="relative mt-3 flex-1 text-sm leading-relaxed text-ink-soft">{belief.text}</p>

                {/* Gold progress line that grows on hover */}
                <div className="relative mt-6 h-px w-full overflow-hidden bg-line">
                  <span className="block h-full w-0 bg-gradient-to-r from-luxury-gold via-primary-500 to-luxury-gold transition-all duration-700 ease-out group-hover:w-full" />
                </div>
              </motion.article>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ============================== CTA ============================== */}
      <section className="bg-canvas pt-16 lg:pt-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="relative overflow-hidden rounded-[2rem] border border-line bg-[#1C1917] text-white shadow-card"
          >
            <img
              src={BUILDER_IMG}
              alt=""
              aria-hidden="true"
              loading="lazy"
              className="absolute inset-y-0 right-0 hidden h-full w-1/2 object-cover object-[50%_32%] opacity-45 lg:block"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#1C1917] via-[#1C1917]/95 to-[#1C1917]/35"
              aria-hidden="true"
            />
            <div className="pointer-events-none absolute -left-20 -top-24 h-80 w-80 rounded-full bg-primary-600/40 blur-3xl" aria-hidden="true" />
            <div className="pointer-events-none absolute -right-16 bottom-0 h-72 w-72 rounded-full bg-luxury-gold/25 blur-3xl" aria-hidden="true" />
            <div className="pointer-events-none absolute inset-0 bg-noise opacity-[0.05]" aria-hidden="true" />

            <div className="relative max-w-2xl px-7 py-10 sm:px-10 sm:py-12 lg:px-14 lg:py-16">
              <span className="inline-flex items-center gap-2 rounded-full border border-luxury-gold/40 bg-white/[0.07] px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-luxury-gold-soft">
                <HiOutlineGlobe size={13} className="text-luxury-gold" aria-hidden="true" /> A note to every dreamer
              </span>
              <h2 className="mt-4 font-serif text-3xl font-semibold leading-tight text-white sm:text-4xl lg:text-[2.75rem]">
                Every big dream starts with one brave little step.
              </h2>
              <p className="mt-3.5 max-w-xl text-sm leading-relaxed text-white/65 sm:text-[15px]">
                You do not need a perfect plan. You need a first step, a reason that keeps tugging at your
                heart, and the courage to keep showing up. That is how HR’s Hub began — and it is how your
                next chapter can begin too.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link to="/shop" className="btn-gold !px-7 !py-3.5">
                  Shop the Collection <HiOutlineArrowRight size={16} />
                </Link>
                <a
                  href="https://wa.me/923416275384"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-white/[0.06] px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:border-luxury-gold/70 hover:bg-white/[0.12]"
                >
                  <HiOutlineChatAlt2 size={17} className="text-luxury-gold" /> Say salaam on WhatsApp
                </a>
              </div>

              <p className="mt-5 text-xs leading-relaxed text-white/45">
                New around here? Start with{' '}
                <Link to="/about" className="font-semibold text-luxury-gold-soft underline-offset-4 transition-colors hover:text-white hover:underline">
                  our story
                </Link>{' '}
                or browse the{' '}
                <Link to="/blog" className="font-semibold text-luxury-gold-soft underline-offset-4 transition-colors hover:text-white hover:underline">
                  Style Journal
                </Link>
                .
              </p>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
