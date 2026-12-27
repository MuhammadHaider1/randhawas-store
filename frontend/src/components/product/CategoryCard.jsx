import { Link } from 'react-router-dom'
import { HiOutlineArrowRight, HiOutlineSparkles } from 'react-icons/hi'

export default function CategoryCard({ category }) {
  // Use only the image the store owner assigned to the category itself.
  const img = category.image
  const count = category.product_count || 0

  return (
    <Link
      to={`/shop?category__parent=${category.id}`}
      className="group relative block aspect-[4/5] overflow-hidden rounded-xl border border-line bg-surface-2 shadow-soft transition-all duration-500 hover:-translate-y-1 hover:shadow-card"
    >
      {img ? (
        <img
          src={img}
          alt={category.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.09]"
        />
      ) : (
        <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-primary-100 via-surface-2 to-luxury-gold/25 dark:from-primary-950/50 dark:via-surface-2 dark:to-luxury-gold/10">
          <div className="absolute inset-0 pattern-dots opacity-60" />
          <div className="relative flex flex-col items-center gap-2 text-center">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-surface/80 font-serif text-3xl font-bold text-primary-600 shadow-soft backdrop-blur">
              {category.name.charAt(0)}
            </span>
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.2em] text-ink-faint">
              <HiOutlineSparkles size={12} /> Opening Soon
            </span>
          </div>
        </div>
      )}

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent transition-opacity duration-500 group-hover:from-black/85" />

      {count > 0 && (
        <span className="absolute left-3.5 top-3.5 rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
          {count} {count === 1 ? 'Style' : 'Styles'}
        </span>
      )}

      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4 sm:p-5">
        <div className="min-w-0">
          <h3 className="font-serif text-lg font-semibold leading-tight text-white sm:text-xl">{category.name}</h3>
          <p className="mt-0.5 text-[11px] font-medium uppercase tracking-[0.16em] text-white/65">Explore collection</p>
        </div>
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/15 text-white backdrop-blur-md transition-all duration-300 group-hover:bg-luxury-gold group-hover:text-luxury-dark">
          <HiOutlineArrowRight size={17} className="transition-transform duration-300 group-hover:-rotate-45" />
        </span>
      </div>
    </Link>
  )
}
