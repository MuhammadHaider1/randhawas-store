import { useState, useEffect } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  HiOutlineSearch, HiOutlineTruck, HiOutlineCheckCircle, HiOutlineClock,
  HiOutlineXCircle, HiOutlineChatAlt2, HiOutlineSparkles, HiOutlineCube,
  HiOutlineCash, HiOutlineArrowRight,
} from 'react-icons/hi'
import api from '../utils/api'
import Seo from '../components/seo/Seo'

const statusLabels = {
  pending: 'Pending', confirmed: 'Confirmed', shipped: 'Shipped', delivered: 'Delivered', cancelled: 'Cancelled',
}

const STATUS_STEPS = [
  { key: 'pending', label: 'Order Placed', icon: HiOutlineCube, desc: 'We’ve received your order' },
  { key: 'confirmed', label: 'Payment Verified', icon: HiOutlineCheckCircle, desc: 'Advance confirmed by our team' },
  { key: 'shipped', label: 'Shipped', icon: HiOutlineTruck, desc: 'On its way to you' },
  { key: 'delivered', label: 'Delivered', icon: HiOutlineCheckCircle, desc: 'Enjoy your pieces!' },
]

const fmt = (n) => Number(n || 0).toLocaleString('en-PK', { maximumFractionDigits: 2 })

export default function OrderTrack() {
  const [searchParams] = useSearchParams()
  const [orderId, setOrderId] = useState(searchParams.get('orderId') || '')
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const lookup = async (idToTrack) => {
    const id = String(idToTrack || '').trim()
    if (!id) return
    setLoading(true); setError('')
    try {
      const { data } = await api.get(`/orders/track/${encodeURIComponent(id)}/`)
      setOrder(data)
    } catch {
      setError('We couldn’t find an order with that ID. Please double-check and try again.')
      setOrder(null)
    } finally { setLoading(false) }
  }

  useEffect(() => {
    const preset = searchParams.get('orderId')
    if (preset) lookup(preset)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleTrack = (e) => {
    e.preventDefault()
    lookup(orderId)
  }

  const statusIdx = order ? STATUS_STEPS.findIndex((s) => s.key === order.status) : -1
  const isCancelled = order?.status === 'cancelled'
  const activeStep = order?.status === 'delivered' ? 3 : statusIdx

  return (
    <div className="relative overflow-hidden">
      <Seo title="Track Your Order – HR’s Hub" robots="noindex, nofollow" />
      <div className="pointer-events-none absolute left-1/2 top-0 h-72 w-[42rem] -translate-x-1/2 rounded-full bg-primary-200/30 blur-3xl dark:bg-primary-900/20" aria-hidden="true" />
      <div className="relative mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:py-16">
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="text-center">
          <span className="section-eyebrow"><HiOutlineSparkles size={14} /> Order status</span>
          <h1 className="section-title mt-2.5">Track Your Order</h1>
          <p className="section-subtitle mx-auto mt-2 max-w-md">
            Enter your Order ID (from your confirmation page or WhatsApp message) to see live status.
          </p>
        </motion.div>

        <motion.form
          onSubmit={handleTrack}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mx-auto mt-8 flex max-w-xl flex-col gap-3 rounded-[1.75rem] border border-line bg-surface p-3 shadow-card sm:flex-row sm:items-center sm:rounded-full"
        >
          <div className="relative flex-1">
            <HiOutlineSearch size={19} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint" />
            <input
              type="text"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              placeholder="e.g. RH-ABC12345"
              aria-label="Order ID"
              className="input !rounded-full !border-transparent !bg-transparent !py-3 !pl-11 !pr-4 font-mono text-sm focus:!ring-0"
            />
          </div>
          <button type="submit" disabled={loading || !orderId.trim()} className="btn-primary !px-7 !py-3.5 disabled:opacity-50">
            {loading ? 'Tracking…' : 'Track Order'} <HiOutlineArrowRight size={17} />
          </button>
        </motion.form>

        <div className="mt-3 text-center text-xs text-ink-faint">
          Entered an order ID at checkout? Find it on your <Link to="/order-tracking" className="font-semibold text-primary-600 hover:underline dark:text-primary-400">confirmation page</Link>.
        </div>

        <AnimatePresence mode="wait">
          {error && (
            <motion.div
              key="error"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mx-auto mt-8 flex max-w-xl items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-600 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
            >
              <HiOutlineXCircle size={20} className="shrink-0" /> {error}
            </motion.div>
          )}

          {order && (
            <motion.div
              key={order.order_id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-9 space-y-5 rounded-[2rem] border border-line bg-surface p-6 shadow-card sm:p-8"
            >
              {/* Header */}
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-ink-faint">Order ID</p>
                  <p className="mt-1 font-mono text-xl font-bold text-ink">{order.order_id}</p>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold ${
                    order.status === 'cancelled' ? 'bg-red-100 text-red-600 dark:bg-red-500/15 dark:text-red-300'
                    : order.status === 'delivered' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                    : order.status === 'shipped' ? 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300'
                    : order.status === 'confirmed' ? 'bg-primary-100 text-primary-700 dark:bg-primary-500/15 dark:text-primary-300'
                    : 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
                  }`}
                >
                  {order.status === 'cancelled' ? <HiOutlineXCircle size={15} /> : <HiOutlineClock size={15} />}
                  {statusLabels[order.status] || order.status}
                </span>
              </div>

              {/* Timeline */}
              {!isCancelled && (
                <div className="grid grid-cols-4 gap-2 pt-2">
                  {STATUS_STEPS.map((step, i) => {
                    const done = i <= activeStep
                    const current = i === activeStep
                    const StepIcon = step.icon
                    return (
                      <div key={step.key} className="relative text-center">
                        {i < STATUS_STEPS.length - 1 && (
                          <span className={`absolute left-1/2 top-5 h-0.5 w-full ${i < activeStep ? 'bg-primary-500' : 'bg-line'}`} aria-hidden="true" />
                        )}
                        <span
                          className={`relative z-10 mx-auto grid h-10 w-10 place-items-center rounded-full border-2 transition-colors ${
                            done
                              ? 'border-primary-600 bg-primary-600 text-white shadow-glow'
                              : 'border-line bg-surface text-ink-faint'
                          } ${current ? 'ring-4 ring-primary-500/20' : ''}`}
                        >
                          <StepIcon size={19} />
                        </span>
                        <p className={`mt-2.5 text-[11px] font-bold sm:text-xs ${done ? 'text-ink' : 'text-ink-faint'}`}>{step.label}</p>
                        <p className="mt-0.5 hidden text-[10px] leading-snug text-ink-faint sm:block">{step.desc}</p>
                      </div>
                    )
                  })}
                </div>
              )}

              {isCancelled && (
                <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-600 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
                  This order was cancelled. If you need help, message us on WhatsApp at +92 341 6275384.
                </div>
              )}

              {/* Customer */}
              <div className="grid gap-4 rounded-2xl border border-line bg-surface-2 p-4 sm:grid-cols-2">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-ink-faint">Customer</p>
                  <p className="mt-1 text-sm font-semibold text-ink">{order.customer_name}</p>
                  {order.customer_phone && <p className="text-xs text-ink-soft">{order.customer_phone}</p>}
                </div>
                {order.shipping_address && (
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-ink-faint">Delivery Address</p>
                    <p className="mt-1 text-xs leading-relaxed text-ink-soft">{order.shipping_address}</p>
                  </div>
                )}
              </div>

              {/* Items */}
              {order.items?.length > 0 && (
                <div>
                  <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.16em] text-ink-faint">Items</p>
                  <div className="space-y-2.5">
                    {order.items.map((item, i) => (
                      <div key={i} className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-4 py-3 text-sm">
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-ink">{item.product_name}</p>
                          <p className="text-xs text-ink-faint">
                            Qty {item.quantity}
                            {item.size ? ` · Size ${item.size}` : ''}
                            {item.color ? ` · ${item.color}` : ''}
                          </p>
                        </div>
                        <span className="shrink-0 font-bold text-ink">PKR {fmt(Number(item.price) * item.quantity)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Totals */}
              <div className="space-y-2.5 border-t border-line pt-4 text-sm">
                {order.subtotal !== undefined && (
                  <div className="flex justify-between"><span className="text-ink-soft">Subtotal</span><span className="font-medium text-ink">PKR {fmt(order.subtotal)}</span></div>
                )}
                {Number(order.discount_amount) > 0 && (
                  <div className="flex justify-between text-emerald-600 dark:text-emerald-400"><span>Discount</span><span>− PKR {fmt(order.discount_amount)}</span></div>
                )}
                {order.shipping_fee !== undefined && (
                  <div className="flex justify-between"><span className="text-ink-soft">Shipping</span><span className="font-medium text-ink">PKR {fmt(order.shipping_fee)}</span></div>
                )}
                {order.advance_amount !== undefined && (
                  <div className="flex items-center justify-between text-amber-700 dark:text-amber-300">
                    <span className="inline-flex items-center gap-1.5"><HiOutlineCash size={15} /> Advance (50%)</span>
                    <span className="font-semibold">PKR {fmt(order.advance_amount)}</span>
                  </div>
                )}
                <div className="flex items-baseline justify-between border-t border-line pt-3">
                  <span className="text-base font-bold text-ink">Total</span>
                  <span className="font-serif text-2xl font-bold text-primary-600 dark:text-primary-400">PKR {fmt(order.total)}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <Link to="/shop" className="btn-primary group flex-1 justify-center !py-3.5">
                  Continue Shopping <HiOutlineArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
                </Link>
                <a
                  href={`https://wa.me/923416275384?text=${encodeURIComponent(`Hi! I have a question about my order ${order.order_id}.`)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-outline flex-1 justify-center !py-3.5"
                >
                  <HiOutlineChatAlt2 size={18} /> Ask on WhatsApp
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
