import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import {
  HiOutlineHeart, HiOutlineShoppingBag, HiOutlineTrash, HiOutlineArrowRight,
  HiOutlineSparkles, HiOutlineClock,
} from 'react-icons/hi'
import { removeFromWishlist, clearWishlist } from '../store/wishlistSlice'
import { addToCart, getProductStock, getProductQuantityInCart } from '../store/cartSlice'
import Seo from '../components/seo/Seo'

const fmt = (n) => Number(n || 0).toLocaleString('en-PK')

export default function Wishlist() {
  const dispatch = useDispatch()
  const { items } = useSelector((s) => s.wishlist)
  const cartItems = useSelector((s) => s.cart.items)

  const moveToBag = (item) => {
    const stock = getProductStock(item)
    const inCartQty = getProductQuantityInCart(cartItems, item.id)
    if (stock !== null && inCartQty + 1 > stock) {
      toast.error(inCartQty > 0
        ? `Only ${stock} in stock — you already have ${inCartQty} in your bag.`
        : `${item.name} is out of stock.`)
      return
    }
    dispatch(addToCart({ product: item, quantity: 1 }))
    dispatch(removeFromWishlist(item.id))
    toast.success(`${item.name} added to bag!`)
  }

  return (
    <>
      <Seo title="My Wishlist – HR’s Hub" robots="noindex, nofollow" />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="section-eyebrow"><HiOutlineHeart size={14} /> Saved for later</span>
            <h1 className="section-title mt-2.5">My Wishlist</h1>
            <p className="section-subtitle mt-2 max-w-lg">
              {items.length > 0
                ? `${items.length} ${items.length === 1 ? 'piece' : 'pieces'} you’ve saved. Ready when you are.`
                : 'Tap the heart on any product to save it here for later.'}
            </p>
          </div>
          {items.length > 0 && (
            <button
              type="button"
              onClick={() => { dispatch(clearWishlist()); toast.success('Wishlist cleared') }}
              className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2.5 text-xs font-semibold text-ink-soft transition-colors hover:border-red-200 hover:text-red-500"
            >
              <HiOutlineTrash size={15} /> Clear all
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="card mt-10 flex flex-col items-center px-6 py-20 text-center"
          >
            <span className="grid h-24 w-24 place-items-center rounded-full bg-primary-50 text-primary-500 dark:bg-primary-950/50 dark:text-primary-300">
              <HiOutlineHeart size={42} />
            </span>
            <h2 className="mt-6 font-serif text-2xl font-semibold text-ink sm:text-3xl">Your Wishlist is Empty</h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-soft">
              Save your favourite pieces as you browse — they’ll wait for you right here.
            </p>
            <Link to="/shop" className="btn-primary group mt-7 !px-8 !py-3.5">
              Explore Collection <HiOutlineArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </motion.div>
        ) : (
          <div className="mt-9 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            <AnimatePresence initial={false}>
              {items.map((item, i) => {
                const coming = item.is_coming_soon
                const stock = getProductStock(item)
                const soldOut = item.is_in_stock === false || (stock !== null && stock <= 0)
                const price = Number(item.discount_price || item.price)
                const oldPrice = Number(item.price)
                return (
                  <motion.article
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.94 }}
                    transition={{ duration: 0.3, delay: Math.min(i, 6) * 0.04 }}
                    className="group flex flex-col overflow-hidden rounded-[1.75rem] border border-line bg-surface shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-card"
                  >
                    <Link to={`/shop/${item.slug}`} className="relative block aspect-[4/5] overflow-hidden bg-surface-2">
                      {item.primary_image ? (
                        <img
                          src={item.primary_image}
                          alt={item.name}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.07]"
                        />
                      ) : (
                        <div className="grid h-full w-full place-items-center bg-gradient-to-br from-primary-50 via-surface-2 to-luxury-gold/20 dark:from-primary-950/40 dark:via-surface-2 dark:to-luxury-gold/10">
                          <span className="font-serif text-4xl font-bold text-primary-300">HR</span>
                        </div>
                      )}
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                      {coming ? (
                        <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-luxury-gold px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-luxury-dark">
                          <HiOutlineClock size={11} /> Coming Soon
                        </span>
                      ) : item.has_discount ? (
                        <span className="absolute left-3 top-3 rounded-full bg-primary-600 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                          -{item.discount_percent}% Off
                        </span>
                      ) : null}
                    </Link>

                    <div className="flex flex-1 flex-col p-4 sm:p-[1.15rem]">
                      <p className="truncate text-[10px] font-bold uppercase tracking-[0.2em] text-ink-faint">
                        {item.category_name || 'Collection'}
                      </p>
                      <Link
                        to={`/shop/${item.slug}`}
                        className="mt-1.5 line-clamp-2 font-serif text-[17px] font-semibold leading-snug text-ink transition-colors hover:text-primary-600"
                      >
                        {item.name}
                      </Link>

                      <div className="mt-3 flex flex-wrap items-baseline gap-2">
                        <span className="text-base font-bold text-primary-600 dark:text-primary-400">PKR {fmt(price)}</span>
                        {item.has_discount && oldPrice > price && (
                          <span className="text-xs text-ink-faint line-through">PKR {fmt(oldPrice)}</span>
                        )}
                        {coming && <span className="text-xs font-semibold text-luxury-gold-deep dark:text-luxury-gold-soft">Coming Soon</span>}
                      </div>

                      <div className="mt-auto flex items-center gap-2 pt-4">
                        <button
                          type="button"
                          disabled={coming || soldOut}
                          onClick={() => moveToBag(item)}
                          className="btn-primary flex-1 !px-4 !py-2.5 text-xs disabled:cursor-not-allowed disabled:opacity-45"
                        >
                          <HiOutlineShoppingBag size={15} /> {coming ? 'Soon' : soldOut ? 'Sold Out' : 'Add to Bag'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            dispatch(removeFromWishlist(item.id))
                            toast('Removed from wishlist', { icon: '💔' })
                          }}
                          className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line text-ink-faint transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/30"
                          aria-label={`Remove ${item.name} from wishlist`}
                        >
                          <HiOutlineTrash size={17} />
                        </button>
                      </div>
                    </div>
                  </motion.article>
                )
              })}
            </AnimatePresence>
          </div>
        )}

        {items.length > 0 && (
          <div className="mt-12 flex justify-center">
            <Link to="/shop" className="inline-flex items-center gap-2 text-sm font-bold text-primary-600 transition-colors hover:text-primary-700 dark:text-primary-400">
              <HiOutlineSparkles size={16} /> Discover more pieces
            </Link>
          </div>
        )}
      </div>
    </>
  )
}
