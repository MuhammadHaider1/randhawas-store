import { motion, AnimatePresence } from 'framer-motion'
import { useSelector, useDispatch } from 'react-redux'
import { Link } from 'react-router-dom'
import { HiOutlineX, HiMinus, HiPlus, HiOutlineTrash, HiOutlineShoppingBag, HiOutlineTruck, HiOutlineArrowRight } from 'react-icons/hi'
import toast from 'react-hot-toast'
import { removeFromCart, updateQuantity } from '../../store/cartSlice'

export default function CartDrawer({ isOpen, onClose }) {
  const { items, total, itemCount } = useSelector((s) => s.cart)
  const dispatch = useDispatch()

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[85] bg-black/55 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 320 }}
            className="fixed inset-y-0 right-0 z-[90] flex w-full max-w-md flex-col bg-surface shadow-card"
            aria-label="Shopping bag"
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-2xl bg-primary-50 text-primary-600 dark:bg-primary-950/50 dark:text-primary-300">
                  <HiOutlineShoppingBag size={20} />
                </span>
                <div>
                  <h2 className="font-serif text-xl font-semibold leading-none text-ink">Shopping Bag</h2>
                  <p className="mt-1 text-xs text-ink-faint">{itemCount} {itemCount === 1 ? 'item' : 'items'}</p>
                </div>
              </div>
              <button type="button" onClick={onClose} className="btn-icon" aria-label="Close cart">
                <HiOutlineX size={22} />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
                <div className="grid h-24 w-24 place-items-center rounded-full bg-primary-50 text-primary-500 dark:bg-primary-950/50">
                  <HiOutlineShoppingBag size={40} />
                </div>
                <h3 className="mt-6 font-serif text-2xl text-ink">Your bag is empty</h3>
                <p className="mt-2 text-sm text-ink-soft">Discover something beautiful from our curated collection.</p>
                <Link to="/shop" onClick={onClose} className="btn-primary mt-7">
                  Start Shopping <HiOutlineArrowRight size={16} />
                </Link>
              </div>
            ) : (
              <>
                <div className="flex-1 space-y-3 overflow-y-auto px-5 py-5">
                  {items.map((item) => {
                    const unit = Number(item.discountPrice || item.price)
                    const stock = item.stock === null || item.stock === undefined ? null : Math.max(0, Math.floor(Number(item.stock)))
                    const productQty = items.reduce((sum, i) => (i.product === item.product ? sum + i.quantity : sum), 0)
                    const atLimit = stock !== null && productQty >= stock
                    return (
                      <motion.div
                        key={item.cartKey}
                        layout
                        initial={{ opacity: 0, x: 24 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 24 }}
                        className="flex gap-4 rounded-2xl border border-line bg-surface-2 p-3"
                      >
                        <Link to={`/shop/${item.slug}`} onClick={onClose} className="h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-line/50">
                          {item.image && <img src={item.image} alt={item.name} className="h-full w-full object-cover" loading="lazy" />}
                        </Link>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <Link to={`/shop/${item.slug}`} onClick={onClose} className="line-clamp-2 text-sm font-semibold text-ink transition-colors hover:text-primary-600">
                              {item.name}
                            </Link>
                            <button
                              type="button"
                              onClick={() => dispatch(removeFromCart(item.cartKey))}
                              className="shrink-0 rounded-lg p-1 text-ink-faint transition-colors hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/30"
                              aria-label={`Remove ${item.name}`}
                            >
                              <HiOutlineTrash size={17} />
                            </button>
                          </div>
                          {(item.size || item.color) && (
                            <p className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-ink-faint">
                              {[item.size && `Size ${item.size}`, item.color].filter(Boolean).join(' · ')}
                            </p>
                          )}
                          <div className="mt-2.5 flex items-end justify-between gap-2">
                            <div>
                              <div className="flex items-center rounded-full border border-line bg-surface">
                                <button
                                  type="button"
                                  onClick={() => dispatch(updateQuantity({ cartKey: item.cartKey, quantity: item.quantity - 1 }))}
                                  className="grid h-8 w-8 place-items-center rounded-l-full text-ink-soft transition-colors hover:bg-surface-2 hover:text-primary-600"
                                  aria-label="Decrease quantity"
                                >
                                  <HiMinus size={13} />
                                </button>
                                <span className="w-7 text-center text-sm font-semibold text-ink">{item.quantity}</span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (atLimit) {
                                      toast.error(`Only ${stock} in stock for ${item.name}.`)
                                      return
                                    }
                                    dispatch(updateQuantity({ cartKey: item.cartKey, quantity: item.quantity + 1 }))
                                  }}
                                  className="grid h-8 w-8 place-items-center rounded-r-full text-ink-soft transition-colors hover:bg-surface-2 hover:text-primary-600"
                                  aria-label="Increase quantity"
                                >
                                  <HiPlus size={13} />
                                </button>
                              </div>
                              {stock !== null && (stock <= 5 || atLimit) && (
                                <p className={`mt-1 text-[10px] font-semibold ${atLimit ? 'text-red-500' : 'text-amber-600 dark:text-amber-400'}`}>
                                  {atLimit ? `Max stock reached (${stock})` : `Only ${stock} in stock`}
                                </p>
                              )}
                            </div>
                            <p className="text-sm font-bold text-ink">PKR {(unit * item.quantity).toLocaleString('en-PK', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}</p>
                          </div>
                        </div>
                      </motion.div>
                    )
                  })}
                </div>

                <div className="space-y-4 border-t border-line bg-surface px-5 py-5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-ink-soft">Subtotal</span>
                    <span className="font-bold text-ink">PKR {Number(total).toLocaleString('en-PK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                  <p className="flex items-center gap-2 rounded-xl bg-primary-50 px-3.5 py-2.5 text-xs font-medium text-primary-700 dark:bg-primary-950/40 dark:text-primary-300">
                    <HiOutlineTruck size={16} className="shrink-0" /> Flat PKR 300 shipping · 50% advance, 50% on delivery
                  </p>
                  <Link to="/checkout" onClick={onClose} className="btn-primary w-full !py-4">
                    Proceed to Checkout <HiOutlineArrowRight size={16} />
                  </Link>
                  <div className="flex items-center justify-between text-sm">
                    <button type="button" onClick={onClose} className="font-medium text-ink-soft transition-colors hover:text-ink">
                      Continue Shopping
                    </button>
                    <Link to="/cart" onClick={onClose} className="font-semibold text-primary-600 hover:underline">
                      View Full Bag
                    </Link>
                  </div>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
