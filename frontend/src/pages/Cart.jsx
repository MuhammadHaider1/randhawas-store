import { useSelector, useDispatch } from 'react-redux'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import {
  HiOutlineTrash, HiMinus, HiPlus, HiOutlineArrowLeft, HiOutlineShoppingBag,
  HiOutlineTruck, HiOutlineShieldCheck, HiOutlineArrowRight, HiOutlineSparkles,
} from 'react-icons/hi'
import { removeFromCart, updateQuantity } from '../store/cartSlice'
import Seo from '../components/seo/Seo'

const money = (n) => Number(n || 0).toLocaleString('en-PK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export default function Cart() {
  const { items, total, itemCount } = useSelector((s) => s.cart)
  const dispatch = useDispatch()
  const savings = items.reduce(
    (sum, item) => sum + (item.discountPrice ? (Number(item.price) - Number(item.discountPrice)) * item.quantity : 0),
    0
  )

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6 lg:py-28">
        <Seo title="Shopping Bag – HR’s Hub" robots="noindex, nofollow" />
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
          <span className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-primary-50 text-primary-500 dark:bg-primary-950/50 dark:text-primary-300">
            <HiOutlineShoppingBag size={42} />
          </span>
          <h1 className="mt-7 font-serif text-3xl font-semibold text-ink sm:text-4xl">Your Bag is Empty</h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-soft sm:text-[15px]">
            Looks like you haven’t added any pieces yet. Explore our curated collection and find something you’ll love.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/shop" className="btn-primary group !px-8 !py-3.5">
              <HiOutlineArrowLeft size={17} className="transition-transform group-hover:-translate-x-1" /> Shop Now
            </Link>
            <Link to="/wishlist" className="btn-outline group !px-8 !py-3.5">
              View Wishlist <HiOutlineArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <Seo title="Shopping Bag – HR’s Hub" robots="noindex, nofollow" />
      {/* Header */}
      <div className="mb-8">
        <nav className="flex items-center gap-2 text-xs font-semibold text-ink-faint" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-primary-600">Home</Link>
          <span>/</span>
          <span className="text-ink-soft">Shopping Bag</span>
        </nav>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="section-eyebrow"><HiOutlineSparkles size={14} /> Your selection</span>
            <h1 className="mt-2.5 font-serif text-3xl font-semibold text-ink sm:text-4xl">
              Shopping Bag <span className="text-lg font-normal text-ink-faint">({itemCount} {itemCount === 1 ? 'item' : 'items'})</span>
            </h1>
          </div>
          <Link to="/shop" className="group inline-flex items-center gap-1.5 text-sm font-semibold text-primary-600 transition-colors hover:text-primary-700 dark:text-primary-400">
            <HiOutlineArrowLeft size={16} className="transition-transform group-hover:-translate-x-1" /> Continue shopping
          </Link>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <AnimatePresence initial={false}>
            {items.map((item) => {
              const unit = Number(item.discountPrice || item.price)
              const stock = item.stock === null || item.stock === undefined ? null : Math.max(0, Math.floor(Number(item.stock)))
              const productQty = items.reduce((sum, i) => (i.product === item.product ? sum + i.quantity : sum), 0)
              const atLimit = stock !== null && productQty >= stock
              return (
                <motion.div
                  key={item.cartKey}
                  layout
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -30 }}
                  transition={{ duration: 0.25 }}
                  className="flex gap-4 rounded-[1.75rem] border border-line bg-surface p-4 shadow-soft transition-shadow hover:shadow-card sm:gap-5 sm:p-5"
                >
                  <Link
                    to={`/shop/${item.slug}`}
                    className="h-28 w-24 shrink-0 overflow-hidden rounded-2xl bg-surface-2 sm:h-32 sm:w-28"
                  >
                    {item.image ? (
                      <img src={item.image} alt={item.name} className="h-full w-full object-cover transition-transform duration-500 hover:scale-105" />
                    ) : (
                      <span className="grid h-full w-full place-items-center font-serif text-xl font-bold text-primary-400">HR</span>
                    )}
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <Link
                          to={`/shop/${item.slug}`}
                          className="font-serif text-lg font-semibold leading-snug text-ink transition-colors hover:text-primary-600 sm:text-xl"
                        >
                          {item.name}
                        </Link>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2">
                          {item.size && (
                            <span className="rounded-full bg-surface-2 px-2.5 py-0.5 text-[11px] font-semibold text-ink-soft">Size {item.size}</span>
                          )}
                          {item.color && (
                            <span className="rounded-full bg-surface-2 px-2.5 py-0.5 text-[11px] font-semibold text-ink-soft">{item.color}</span>
                          )}
                        </div>
                        <div className="mt-2 flex items-baseline gap-2">
                          <span className="text-base font-bold text-primary-600 dark:text-primary-400">PKR {money(unit)}</span>
                          {item.discountPrice && (
                            <span className="text-xs text-ink-faint line-through">PKR {money(item.price)}</span>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          dispatch(removeFromCart(item.cartKey))
                          toast.success('Removed from bag')
                        }}
                        className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-ink-faint transition-colors hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/30"
                        aria-label={`Remove ${item.name}`}
                      >
                        <HiOutlineTrash size={18} />
                      </button>
                    </div>

                    <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-4">
                      <div>
                        <div className="inline-flex items-center rounded-full border border-line bg-surface-2">
                          <button
                            type="button"
                            onClick={() => dispatch(updateQuantity({ cartKey: item.cartKey, quantity: item.quantity - 1 }))}
                            className="grid h-9 w-9 place-items-center rounded-l-full text-ink-soft transition-colors hover:bg-surface hover:text-primary-600"
                            aria-label="Decrease quantity"
                          >
                            {item.quantity === 1 ? <HiOutlineTrash size={14} /> : <HiMinus size={14} />}
                          </button>
                          <span className="w-8 text-center text-sm font-bold text-ink">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => {
                              if (atLimit) {
                                toast.error(`Only ${stock} in stock for ${item.name}.`)
                                return
                              }
                              dispatch(updateQuantity({ cartKey: item.cartKey, quantity: item.quantity + 1 }))
                            }}
                            className="grid h-9 w-9 place-items-center rounded-r-full text-ink-soft transition-colors hover:bg-surface hover:text-primary-600"
                            aria-label="Increase quantity"
                          >
                            <HiPlus size={14} />
                          </button>
                        </div>
                        {stock !== null && (stock <= 5 || atLimit) && (
                          <p className={`mt-1.5 text-[11px] font-semibold ${atLimit ? 'text-red-500' : 'text-amber-600 dark:text-amber-400'}`}>
                            {atLimit ? `Max stock reached (${stock})` : `Only ${stock} in stock`}
                          </p>
                        )}
                      </div>
                      <p className="text-base font-bold text-ink">PKR {money(unit * item.quantity)}</p>
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </AnimatePresence>

          {/* Perks */}
          <div className="grid gap-3 rounded-[1.75rem] border border-line bg-surface-2/70 p-4 sm:grid-cols-3">
            {[
              { icon: HiOutlineTruck, title: 'Flat PKR 300', sub: 'Shipping nationwide' },
              { icon: HiOutlineShieldCheck, title: '50% Advance', sub: 'Balance on delivery' },
              { icon: HiOutlineShoppingBag, title: 'Easy Returns', sub: 'Message us on WhatsApp' },
            ].map((p) => (
              <div key={p.title} className="flex items-center gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-surface text-primary-600 shadow-soft dark:text-primary-300">
                  <p.icon size={20} />
                </span>
                <div>
                  <p className="text-sm font-bold text-ink">{p.title}</p>
                  <p className="text-[11px] text-ink-soft">{p.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Summary */}
        <div>
          <div className="sticky top-32 space-y-5 rounded-[1.9rem] border border-line bg-surface p-6 shadow-card sm:p-7">
            <h2 className="font-serif text-2xl font-semibold text-ink">Order Summary</h2>
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-ink-soft">Subtotal ({itemCount} {itemCount === 1 ? 'item' : 'items'})</span>
                <span className="font-semibold text-ink">PKR {money(total)}</span>
              </div>
              {savings > 0 && (
                <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400">
                  <span>You saved</span>
                  <span className="font-semibold">− PKR {money(savings)}</span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-ink-soft">Shipping</span>
                <span className="font-semibold text-ink">PKR 300.00</span>
              </div>
              <div className="h-px bg-line" />
              <div className="flex items-baseline justify-between">
                <span className="text-base font-bold text-ink">Total</span>
                <span className="font-serif text-2xl font-bold text-primary-600 dark:text-primary-400">
                  PKR {money(total + 300)}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-amber-50 px-3.5 py-2.5 text-xs font-semibold text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
                <span>Pay today (50% advance)</span>
                <span>PKR {money((total + 300) / 2)}</span>
              </div>
              <p className="text-center text-[11px] leading-relaxed text-ink-faint">
                Remaining PKR {money((total + 300) / 2)} is paid on delivery.
              </p>
            </div>

            <Link to="/checkout" className="btn-primary group w-full !py-4 text-[15px]">
              Proceed to Checkout
              <HiOutlineArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
            </Link>

            <div className="rounded-2xl border border-line bg-surface-2 p-4 text-center">
              <p className="text-xs font-semibold text-ink">Need styling advice?</p>
              <p className="mt-1 text-[11px] text-ink-soft">Chat with Aria or WhatsApp us at +92 341 6275384</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
