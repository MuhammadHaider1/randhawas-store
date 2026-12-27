import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { HiOutlineSparkles, HiOutlineChevronRight } from 'react-icons/hi'

/**
 * Editorial page hero used across the storefront.
 * When `image` is supplied it becomes a full-bleed photographic banner with a
 * warm espresso/burgundy wash; otherwise a rich, branded gradient is rendered.
 */
export default function PageBanner({
  eyebrow,
  title,
  subtitle,
  image,
  imageAlt = '',
  breadcrumbs = [],
  aside = null,
  children = null,
  icon: Icon = HiOutlineSparkles,
}) {
  const hasImage = Boolean(image)

  return (
    <section className="relative isolate overflow-hidden border-b border-line bg-[#1C1917] text-[#FAF7F2]">
      {hasImage ? (
        <img
          src={image}
          alt={imageAlt}
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
      ) : (
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(196,164,124,0.30),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(110,29,44,0.65),transparent_62%)]"
          aria-hidden="true"
        />
      )}

      {/* Readability wash over photography */}
      <div
        className={`absolute inset-0 ${
          hasImage
            ? 'bg-gradient-to-r from-[#1C1917]/95 via-[#1C1917]/80 to-[#1C1917]/35'
            : 'bg-gradient-to-r from-[#1C1917]/55 via-[#1C1917]/25 to-transparent'
        }`}
        aria-hidden="true"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1C1917]/75 via-transparent to-[#1C1917]/25" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 bg-noise opacity-[0.05]" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-luxury-gold/20 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute bottom-0 left-1/4 h-56 w-72 rounded-full bg-primary-600/25 blur-3xl" aria-hidden="true" />
      <div
        className="pointer-events-none absolute right-8 top-8 hidden h-52 w-72 pattern-dots opacity-25 [mask-image:radial-gradient(circle_at_top_right,black,transparent_75%)] lg:block"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-9 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
        {breadcrumbs.length > 0 && (
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-white/55"
          >
            {breadcrumbs.map((crumb, index) => {
              const last = index === breadcrumbs.length - 1
              return (
                <span key={`${crumb.label}-${index}`} className="inline-flex items-center gap-2">
                  {index > 0 && <HiOutlineChevronRight size={12} className="text-luxury-gold/70" aria-hidden="true" />}
                  {crumb.to && !last ? (
                    <Link to={crumb.to} className="transition-colors hover:text-white">
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className={last ? 'text-luxury-gold-soft' : ''}>{crumb.label}</span>
                  )}
                </span>
              )
            })}
          </nav>
        )}

        <div
          className={`${breadcrumbs.length ? 'mt-5 ' : 'mt-1 '}grid items-end gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-12`}
        >
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="min-w-0"
          >
            {eyebrow && (
              <span className="inline-flex items-center gap-2 rounded-full border border-luxury-gold/40 bg-white/[0.07] px-3.5 py-1.5 text-[9.5px] font-bold uppercase tracking-[0.24em] text-luxury-gold-soft backdrop-blur-sm sm:text-[10.5px]">
                <Icon size={13} className="text-luxury-gold" aria-hidden="true" /> {eyebrow}
              </span>
            )}
            <h1 className="mt-4 max-w-3xl font-serif text-[2.35rem] font-semibold leading-[1.04] tracking-[-0.01em] text-white sm:text-[3rem] lg:text-[3.6rem]">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-3.5 max-w-xl text-[13.5px] leading-relaxed text-white/70 sm:text-[15px]">
                {subtitle}
              </p>
            )}
            {children}
          </motion.div>

          {aside && (
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="w-full lg:w-auto"
            >
              {aside}
            </motion.div>
          )}
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-luxury-gold/60 to-transparent" aria-hidden="true" />
    </section>
  )
}
