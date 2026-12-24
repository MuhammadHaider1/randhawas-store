import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  HiShoppingBag, HiCurrencyDollar, HiClipboardList, HiCube, HiUsers,
  HiCash, HiBadgeCheck, HiEye, HiOutlineSparkles, HiOutlinePhotograph,
  HiOutlineArrowRight, HiOutlineRefresh, HiCheckCircle,
} from 'react-icons/hi'
import api from '../../utils/api'
import {
  SOFT_CARD, BTN_PRIMARY, BTN_SECONDARY, PageHeader, LoadingState,
  ErrorNote, EmptyState, Badge, AdminModal, orderStatusTone, paymentStatusTone,
  paymentLabel, formatMoney, formatDateTime, getApiError,
} from './adminUi'

const container = { hidden: {}, show: { transition: { staggerChildren: 0.05 } } }
const item = { hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0 } }

const statMeta = [
  { key: 'total_orders', label: 'Total Orders', icon: HiClipboardList, tone: 'burgundy', hint: 'All time' },
  { key: 'pending_orders', label: 'Pending Orders', icon: HiShoppingBag, tone: 'gold', hint: 'Awaiting action' },
  { key: 'total_revenue', label: 'Total Revenue', icon: HiCurrencyDollar, tone: 'sage', hint: 'Order value', money: true },
  { key: 'advance_orders', label: 'Advance Orders', icon: HiCash, tone: 'gold', hint: 'Prepaid / transfer' },
  { key: 'pending_verification', label: 'Pending Verify', icon: HiBadgeCheck, tone: 'rose', hint: 'Receipts to check' },
  { key: 'total_products', label: 'Products', icon: HiCube, tone: 'slate', hint: 'Active catalogue' },
  { key: 'total_customers', label: 'Customers', icon: HiUsers, tone: 'slate', hint: 'Registered shoppers' },
]

const iconTones = {
  burgundy: 'bg-primary-50 text-primary-600 dark:bg-primary-950/50 dark:text-primary-300',
  gold: 'bg-luxury-gold/15 text-luxury-gold-deep dark:text-luxury-gold-soft',
  sage: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
  rose: 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300',
  slate: 'bg-surface-2 text-ink-soft',
}

export default function DashboardHome() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedOrder, setSelectedOrder] = useState(null)

  const fetchStats = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const { data } = await api.get('/dashboard/stats/')
      setStats(data)
    } catch (err) {
      setError(getApiError(err, 'Could not load dashboard statistics.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchStats() }, [fetchStats])

  const pendingPayments = stats?.pending_payment_orders || []

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Atelier Overview"
        title="Dashboard"
        subtitle="A quiet look at the boutique — orders, payments, and the pieces catching your customers' eyes."
        actions={
          <>
            <button type="button" onClick={fetchStats} disabled={loading} className={BTN_SECONDARY} aria-label="Refresh dashboard">
              <HiOutlineRefresh size={15} className={loading ? 'animate-spin' : ''} /> Refresh
            </button>
            <Link to="/admin/products" className={BTN_PRIMARY}>
              <HiCube size={15} /> Manage Products
            </Link>
          </>
        }
      />

      {error && <ErrorNote message={error} onRetry={fetchStats} />}

      {loading && !stats ? (
        <div className={SOFT_CARD}>
          <LoadingState label="Preparing the overview" />
        </div>
      ) : stats ? (
        <>
          {/* Stat cards */}
          <motion.div variants={item} className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
            {statMeta.map((stat) => {
              const Icon = stat.icon
              const raw = stats[stat.key] ?? 0
              const value = stat.money ? formatMoney(raw) : Number(raw).toLocaleString('en-PK')
              return (
                <motion.div
                  key={stat.key}
                  variants={item}
                  className={`${SOFT_CARD} group relative overflow-hidden p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-card sm:p-5`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className={`grid h-10 w-10 place-items-center rounded-xl ${iconTones[stat.tone]}`}>
                      <Icon size={19} />
                    </span>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-faint">{stat.hint}</span>
                  </div>
                  <p className={`mt-4 font-serif font-semibold leading-none tracking-tight text-ink ${stat.money ? 'text-[1.65rem] sm:text-[1.95rem]' : 'text-3xl sm:text-[2.1rem]'}`}>
                    {value}
                  </p>
                  <p className="mt-2 text-[10.5px] font-bold uppercase tracking-[0.16em] text-ink-soft">{stat.label}</p>
                </motion.div>
              )
            })}
            {/* Decorative editorial tile completes the grid on wide screens */}
            <motion.div
              variants={item}
              className="relative flex flex-col justify-between overflow-hidden rounded-2xl bg-[#521420] p-5 text-white shadow-glow"
            >
              <div className="pointer-events-none absolute -right-8 -top-10 h-36 w-36 rounded-full bg-luxury-gold/20 blur-2xl" aria-hidden="true" />
              <HiOutlineSparkles size={21} className="relative text-luxury-gold" />
              <div className="relative">
                <p className="font-serif text-[1.65rem] font-semibold leading-[1.05]">
                  Curated with care, delivered nationwide.
                </p>
                <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/55">
                  Flat PKR 300 · 50/50 payments
                </p>
              </div>
            </motion.div>
          </motion.div>

          {/* Pending payment orders */}
          <motion.section variants={item} className={`${SOFT_CARD} overflow-hidden`}>
            <div className="flex flex-col gap-3 border-b border-line px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div>
                <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.24em] text-primary-600 dark:text-primary-400">Payments desk</p>
                <h2 className="font-serif text-2xl font-semibold leading-none text-ink">Pending Payment Orders</h2>
                <p className="mt-1.5 text-xs text-ink-soft">Advance transfers awaiting receipt verification.</p>
              </div>
              <Badge tone={pendingPayments.length ? 'gold' : 'sage'} dot>
                {pendingPayments.length} pending
              </Badge>
            </div>

            {pendingPayments.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] text-sm">
                  <thead className="border-b border-line bg-surface-2/60 text-left">
                    <tr>
                      {['Order', 'Customer', 'Placed', 'Amount', 'Method', 'Payment', 'Receipt', ''].map((head, i) => (
                        <th key={head || i} className="whitespace-nowrap px-4 py-3 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-faint first:pl-5 last:pr-5 sm:first:pl-6 sm:last:pr-6">
                          {head}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {pendingPayments.map((order) => (
                      <tr key={order.id} className="transition-colors hover:bg-surface-2/60">
                        <td className="whitespace-nowrap px-4 py-3.5 pl-5 font-mono text-xs font-semibold text-ink sm:pl-6">{order.order_id}</td>
                        <td className="px-4 py-3.5">
                          <p className="font-semibold text-ink">{order.customer_name}</p>
                          <p className="text-xs text-ink-faint">{order.customer_phone}</p>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-xs text-ink-soft">{formatDateTime(order.created_at)}</td>
                        <td className="whitespace-nowrap px-4 py-3.5 font-semibold text-ink">{formatMoney(order.total)}</td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-xs text-ink-soft">{paymentLabel(order.payment_method)}</td>
                        <td className="whitespace-nowrap px-4 py-3.5">
                          <Badge tone={paymentStatusTone(order.payment_status)} dot>{order.payment_status}</Badge>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5">
                          {order.payment_receipt ? (
                            <button
                              type="button"
                              onClick={() => setSelectedOrder(order)}
                              className="group relative inline-flex h-11 w-11 overflow-hidden rounded-xl border border-line bg-surface-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-600"
                              title="View payment receipt"
                            >
                              <img src={order.payment_receipt} alt={`Receipt for ${order.order_id}`} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110" />
                            </button>
                          ) : (
                            <span className="text-xs text-ink-faint">No receipt</span>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 pr-5 text-right sm:pr-6">
                          <button
                            type="button"
                            onClick={() => setSelectedOrder(order)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[11px] font-bold text-primary-600 transition-all hover:border-primary-200 hover:bg-primary-50 dark:text-primary-300 dark:hover:bg-primary-950/40"
                          >
                            <HiEye size={14} /> View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState
                icon={HiCheckCircle}
                title="All payments are settled"
                description="There are no pending advance payments waiting for verification right now."
              />
            )}
          </motion.section>

          {/* Recent orders & top products */}
          <div className="grid gap-5 lg:grid-cols-5">
            <motion.section variants={item} className={`${SOFT_CARD} p-5 sm:p-6 lg:col-span-3`}>
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.24em] text-primary-600 dark:text-primary-400">Latest activity</p>
                  <h2 className="font-serif text-2xl font-semibold leading-none text-ink">Recent Orders</h2>
                </div>
                <Link to="/admin/orders" className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-primary-600 transition-all hover:gap-2.5 dark:text-primary-300">
                  View all <HiOutlineArrowRight size={14} />
                </Link>
              </div>

              {stats.recent_orders?.length > 0 ? (
                <div className="divide-y divide-line">
                  {stats.recent_orders.map((order) => (
                    <div key={order.id} className="flex flex-col gap-2 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <p className="font-mono text-xs font-semibold text-ink">{order.order_id}</p>
                        <p className="mt-0.5 truncate text-xs text-ink-soft">
                          {order.customer_name} <span className="text-ink-faint">·</span> {order.customer_phone}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <p className="text-sm font-semibold text-ink">{formatMoney(order.total)}</p>
                        <Badge tone={orderStatusTone(order.status)}>{order.status}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState icon={HiShoppingBag} title="No orders yet" description="New orders will appear here as soon as customers check out." />
              )}
            </motion.section>

            <motion.section variants={item} className={`${SOFT_CARD} p-5 sm:p-6 lg:col-span-2`}>
              <div className="mb-5">
                <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.24em] text-primary-600 dark:text-primary-400">Best loved</p>
                <h2 className="font-serif text-2xl font-semibold leading-none text-ink">Top Selling Products</h2>
              </div>

              {stats.top_products?.length > 0 ? (
                <div className="space-y-5">
                  {stats.top_products.map((product, i) => {
                    const max = stats.top_products[0]?.sold || 1
                    return (
                      <div key={`${product.name}-${i}`}>
                        <div className="flex items-center gap-3">
                          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line bg-surface-2 font-serif text-sm font-bold text-primary-600 dark:text-primary-300">
                            {i + 1}
                          </span>
                          <p className="min-w-0 flex-1 truncate text-sm font-semibold text-ink">{product.name}</p>
                          <span className="whitespace-nowrap text-[11px] font-semibold text-ink-soft">{product.sold} sold</span>
                        </div>
                        <div className="ml-11 mt-2 h-1.5 overflow-hidden rounded-full bg-surface-2">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-primary-500 to-luxury-gold"
                            style={{ width: `${Math.min((product.sold / max) * 100, 100)}%` }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <EmptyState icon={HiOutlineSparkles} title="No sales data yet" description="Your best-selling pieces will be ranked here once orders start coming in." />
              )}
            </motion.section>
          </div>
        </>
      ) : null}

      {/* Order detail modal */}
      <AdminModal
        open={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
        eyebrow="Payment verification"
        title={selectedOrder ? `Order ${selectedOrder.order_id}` : ''}
        subtitle={selectedOrder ? `Placed ${formatDateTime(selectedOrder.created_at)}` : ''}
        maxWidth="max-w-2xl"
        footer={
          <>
            <button type="button" onClick={() => setSelectedOrder(null)} className={BTN_SECONDARY}>Close</button>
            <Link to="/admin/orders" onClick={() => setSelectedOrder(null)} className={BTN_PRIMARY}>
              Go to Orders <HiOutlineArrowRight size={14} />
            </Link>
          </>
        }
      >
        {selectedOrder && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={paymentStatusTone(selectedOrder.payment_status)} dot>{selectedOrder.payment_status}</Badge>
              <Badge tone={orderStatusTone(selectedOrder.status)}>{selectedOrder.status}</Badge>
              <Badge tone="burgundy">{paymentLabel(selectedOrder.payment_method)}</Badge>
            </div>

            <div className="grid grid-cols-1 gap-3 rounded-2xl border border-line bg-surface-2/50 p-4 text-sm sm:grid-cols-2">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-faint">Customer</p>
                <p className="mt-1 font-semibold text-ink">{selectedOrder.customer_name}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-faint">Phone</p>
                <p className="mt-1 font-semibold text-ink">{selectedOrder.customer_phone}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-faint">Email</p>
                <p className="mt-1 break-all text-ink-soft">{selectedOrder.customer_email || '—'}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-faint">WhatsApp</p>
                <p className="mt-1 text-ink-soft">{selectedOrder.customer_whatsapp || '—'}</p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-faint">Shipping Address</p>
                <p className="mt-1 text-ink-soft">
                  {selectedOrder.shipping_address}{selectedOrder.city ? `, ${selectedOrder.city}` : ''}
                </p>
              </div>
            </div>

            <div>
              <p className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-ink-faint">
                <HiOutlinePhotograph size={14} /> Payment Receipt
              </p>
              {selectedOrder.payment_receipt ? (
                <a href={selectedOrder.payment_receipt} target="_blank" rel="noopener noreferrer" className="group block overflow-hidden rounded-2xl border border-line bg-surface-2">
                  <img
                    src={selectedOrder.payment_receipt}
                    alt={`Payment receipt for ${selectedOrder.order_id}`}
                    className="mx-auto max-h-72 w-auto object-contain transition-opacity group-hover:opacity-90"
                  />
                </a>
              ) : (
                <p className="rounded-xl border border-dashed border-line px-4 py-4 text-xs text-ink-faint">No receipt uploaded</p>
              )}
            </div>

            {selectedOrder.items?.length > 0 && (
              <div>
                <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-ink-faint">Items</p>
                <div className="space-y-2">
                  {selectedOrder.items.map((line, i) => (
                    <div key={i} className="flex items-center gap-3 rounded-xl border border-line bg-surface-2/50 p-3">
                      {line.product_image ? (
                        <img src={line.product_image} alt="" className="h-11 w-11 shrink-0 rounded-lg border border-line object-cover" />
                      ) : (
                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-line bg-surface text-ink-faint"><HiOutlineSparkles size={16} /></span>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-ink">{line.product_name}</p>
                        <p className="text-xs text-ink-faint">
                          Qty {line.quantity}
                          {line.size ? ` · ${line.size}` : ''}
                          {line.color ? ` · ${line.color}` : ''}
                        </p>
                      </div>
                      <p className="whitespace-nowrap text-sm font-semibold text-ink">{formatMoney(line.price)}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between rounded-2xl bg-primary-50 px-4 py-3 dark:bg-primary-950/40">
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-ink-soft">Order Total</span>
              <span className="font-serif text-2xl font-semibold text-primary-700 dark:text-primary-300">{formatMoney(selectedOrder.total)}</span>
            </div>
          </div>
        )}
      </AdminModal>
    </motion.div>
  )
}
