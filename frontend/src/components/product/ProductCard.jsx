import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useDispatch, useSelector } from 'react-redux'
import toast from 'react-hot-toast'
import { HiOutlineShoppingBag, HiHeart, HiOutlineHeart, HiOutlineClock } from 'react-icons/hi'
import { addToCart, getProductStock, getProductQuantityInCart } from '../../store/cartSlice'
import { toggleWishlist } from '../../store/wishlistSlice'

const fmt = (n) => Number(n || 0).toLocaleString('en-PK')

export default function ProductCard({ product, index = 0 }) {
  const dispatch = useDispatch()
  const isComing = product.is_coming_soon
  const stock = getProductStock(product)
  const soldOut = product.is_in_stock === false || (stock !== null && stock <= 0)
  const wishlisted = useSelector((s) => s.wishlist.items.some((i) => i.id === product.id))
  const inCartQty = useSelector((s) => getProductQuantityInCart(s.cart.items, product.id))

  const isNew = !isComing && !!product.created_at &&
    (Date.now() - new Date(product.created_at).getTime()) < 1000 * 60 * 60 * 24 * 45

  const handleAdd = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (isComing || soldOut) return
    if (stock !== null) {
      const remaining = Math.max(0, stock - inCartQty)
      if (remaining <= 0) {
        toast.error(inCartQty > 0
          ? `Only ${stock} in stock — you already have ${inCartQty} in your bag.`
          : `${product.name} is out of stock.`)
        return
      }
    }
    dispatch(addToCart({ product, quantity: 1 }))
    toast.success('Added to bag!')
  }

  const handleWishlist = (e) => {
    e.preventDefault()
    e.stopPropagation()
    dispatch(toggleWishlist(product))
    if (wishlisted) toast('Removed from wishlist', { icon: '💔' })
    else toast.success('Saved to wishlist')
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.5, delay: Math.min(index, 7) * 0.06, ease: [0.22, 1, 0.36, 1] }}
      className="h-full"
    >
      <Link
        to={`/shop/${product.slug}`}
        className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-line bg-surface transition-all duration-500 hover:-translate-y-1 hover:border-primary-200 hover:shadow-card dark:hover:border-primary-900"
      >
        {/* Image */}
        <div className="relative aspect-[4/5] overflow-hidden bg-bg-alt">
          {product.primary_image ? (
            <img
              src={product.primary_image}
              alt={product.name}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-bg-alt via-surface-2 to-luxury-gold/20 text-ink-faint">
              <span className="grid h-14 w-14 place-items-center rounded-full bg-surface/80 font-serif text-xl font-bold text-primary-600 shadow-soft">HR</span>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em]">HR&rsquo;s Hub</span>
            </div>
          )}

          {/* Badges — burgundy + champagne gold */}
          <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
            {isComing ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-luxury-gold px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.1em] text-luxury-dark shadow-soft">
                <HiOutlineClock size={11} /> Coming Soon
              </span>
            ) : soldOut ? (
              <span className="rounded-full bg-[#FAF7F2]/95 px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.1em] text-ink shadow-soft backdrop-blur">
                Sold Out
              </span>
            ) : (
              <>
                {product.has_discount && (
                  <span className="rounded-full bg-primary-600 px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.1em] text-white shadow-soft">
                    -{product.discount_percent}% Off
                  </span>
                )}
                {isNew && (
                  <span className="rounded-full bg-luxury-gold px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.1em] text-luxury-dark shadow-soft">
                    New Arrival
                  </span>
                )}
                {!product.has_discount && !isNew && product.is_featured && (
                  <span className="rounded-full bg-primary-600 px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.1em] text-white shadow-soft">
                    Featured
                  </span>
                )}
              </>
            )}
          </div>

          {/* Wishlist */}
          <button
            type="button"
            onClick={handleWishlist}
            aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
            aria-pressed={wishlisted}
            className={`absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full shadow-soft backdrop-blur transition-all duration-300 hover:scale-110 ${
              wishlisted
                ? 'bg-surface text-primary-600'
                : 'bg-surface/85 text-ink-soft hover:text-primary-600'
            }`}
          >
            {wishlisted ? <HiHeart size={17} /> : <HiOutlineHeart size={17} />}
          </button>

          {/* Slide-up Add to Cart pill (always visible on touch screens) */}
          {!isComing && !soldOut && (
            <div className="absolute inset-x-3 bottom-3 translate-y-0 opacity-100 transition-all duration-300 ease-out sm:translate-y-5 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100">
              <button
                type="button"
                onClick={handleAdd}
                aria-label={`Add ${product.name} to cart`}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-primary-600 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-white shadow-glow transition-colors duration-300 hover:bg-primary-700 active:scale-[0.98]"
              >
                <HiOutlineShoppingBag size={15} /> Add to Cart
              </button>
            </div>
          )}
        </div>

        {/* Details */}
        <div className="flex flex-1 flex-col p-4">
          <p className="truncate text-[9.5px] font-bold uppercase tracking-[0.2em] text-ink-faint">
            {product.category_name || 'Collection'}
          </p>
          <h3 className="mt-1.5 line-clamp-2 font-serif text-[19px] font-semibold leading-snug text-ink transition-colors duration-300 group-hover:text-primary-600">
            {product.name}
          </h3>

          <div className="mt-auto pt-3">
            {isComing && (
              <span className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.12em] text-luxury-gold-deep">
                Coming Soon
              </span>
            )}
            {product.has_discount ? (
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <span className="text-[15px] font-bold text-primary-700 dark:text-primary-400">PKR {fmt(product.discount_price)}</span>
                <span className="text-xs text-ink-faint line-through">PKR {fmt(product.price)}</span>
              </div>
            ) : (
              <span className="text-[15px] font-bold text-ink">PKR {fmt(product.price)}</span>
            )}
            {stock !== null && stock > 0 && stock <= 5 && (
              <p className="mt-1 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                Only {stock} left in stock
              </p>
            )}
            {product.sold_count > 0 && (
              <p className="mt-1 text-[11px] font-medium text-ink-faint">{product.sold_count} {product.sold_count === 1 ? 'piece' : 'pieces'} sold</p>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  )
}
