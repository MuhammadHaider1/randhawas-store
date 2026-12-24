import { useCallback, useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import {
  HiX, HiCheck, HiTruck, HiEye, HiPhotograph, HiCash, HiBadgeCheck,
  HiOutlineSearch, HiOutlineRefresh, HiOutlineClipboardList, HiOutlineExternalLink,
} from 'react-icons/hi'
import api from '../../utils/api'
import {
  SOFT_CARD, BTN_PRIMARY, BTN_SECONDARY, PageHeader, LoadingState, ErrorNote,
  EmptyState, Badge, AdminModal, orderStatusTone, paymentStatusTone, paymentLabel,
  formatMoney, formatDate, formatDateTime, getApiError, fetchAllPages, ICON_BTN,
} from './adminUi'

const STATUS_TABS = ['', 'pending', 'confirmed', 'shipped', 'delivered', 'cancelled']
const PAYMENT_TABS = ['', 'cod', 'advance_easypaisa', 'advance_bank']
const ORDER_STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled']

function statusIcon(status) {
  if (status === 'confirmed') return <HiCheck size={15} />
  if (status === 'shipped') return <HiTruck size={15} />
  if (status === 'cancelled') return <HiX size={15} />
  if (status === 'delivered') return <HiBadgeCheck size={15} />
  return null
}

export default function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('')
  const [payFilter, setPayFilter] = useState('')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [updating, setUpdating] = useState('')

  const fetchOrders = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const params = {}
      if (filter) params.status = filter
      if (payFilter) params.payment_method = payFilter
      const data = await fetchAllPages('/dashboard/orders/', params)
      setOrders(data)
    } catch (err) {
      setError(getApiError(err, 'Could not load orders.'))
      setOrders([])
    } finally {
      setLoading(false)
    }
  }, [filter, payFilter])

  useEffect(() => { fetchOrders() }, [fetchOrders])

  const viewOrder = async (order) => {
    setDetailLoading(true)
    try {
      const { data } = await api.get(`/dashboard/orders/${order.id}/`)
      setSelected(data)
    } catch (err) {
      toast.error(getApiError(err, 'Could not load order details.'))
    } finally {
      setDetailLoading(false)
    }
  }

  const updateStatus = async (id, status, paymentStatus) => {
    const actionKey = status ? `status:${status}` : `payment:${paymentStatus}`
    setUpdating(actionKey)
    try {
      const payload = {}
      if (status) payload.status = status
      if (paymentStatus) payload.payment_status = paymentStatus
      const { data } = await api.patch(`/dashboard/orders/${id}/`, payload)
      setSelected((prev) => (prev?.id === id ? { ...prev, ...data } : prev))
      await fetchOrders()
      const labels = {
        confirmed: 'Order confirmed',
        shipped: 'Order marked as shipped',
        delivered: 'Order marked as delivered',
        cancelled: 'Order cancelled',
        pending: 'Order moved back to pending',
      }
      if (status) toast.success(labels[status] || 'Order updated')
      else if (paymentStatus === 'received') toast.success('Payment marked as received')
      else if (paymentStatus === 'verified') toast.success('Payment verified')
    } catch (err) {
      toast.error(getApiError(err, 'Could not update this order.'))
    } finally {
      setUpdating('')
    }
  }

  const filteredOrders = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return orders
    return orders.filter((order) =>
      order.order_id?.toLowerCase().includes(q) ||
      order.customer_name?.toLowerCase().includes(q) ||
      order.customer_phone?.toLowerCase().includes(q)
    )
  }, [orders, query])

  const hasFilters = filter || payFilter || query

  const clearFilters = () => {
    setFilter('')
    setPayFilter('')
    setQuery('')
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <PageHeader
        eyebrow="Order Desk"
        title="Orders"
        subtitle="Track every order, verify advance payments, and keep fulfilment moving."
        actions={
          <>
            <Badge tone="gold" dot>{filteredOrders.length} shown</Badge>
            <button type="button" onClick={fetchOrders} disabled={loading} className={BTN_SECONDARY} aria-label="Refresh orders">
              <HiOutlineRefresh size={15} className={loading ? 'animate-spin' : ''} /> Refresh
            </button>
          </>
        }
      />

      {error && <ErrorNote message={error} onRetry={fetchOrders} />}

      {/* Filters */}
      <div className={`${SOFT_CARD} mb-5 p-4 sm:p-5`}>
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-[10px] font-bold uppercase tracking-[0.18em] text-ink-faint">Status</span>
            {STATUS_TABS.map((s) => (
              <button
                key={s || 'all'}
                type="button"
                onClick={() => setFilter(s)}
                className={`rounded-full border px-3.5 py-1.5 text-[11px] font-bold capitalize transition-all duration-200 ${
                  filter === s
                    ? 'border-primary-600 bg-primary-600 text-white shadow-glow'
                    : 'border-line bg-surface text-ink-soft hover:border-primary-200 hover:text-primary-600 dark:hover:text-primary-300'
                }`}
              >
                {s || 'All'}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 text-[10px] font-bold uppercase tracking-[0.18em] text-ink-faint">Payment</span>
              {PAYMENT_TABS.map((pm) => (
                <button
                  key={pm || 'all'}
                  type="button"
                  onClick={() => setPayFilter(pm)}
                  className={`rounded-full border px-3 py-1.5 text-[11px] font-bold transition-all duration-200 ${
                    payFilter === pm
                      ? 'border-primary-600 bg-primary-600 text-white shadow-glow'
                      : 'border-line bg-surface text-ink-soft hover:border-primary-200 hover:text-primary-600 dark:hover:text-primary-300'
                  }`}
                >
                  {pm === '' ? 'All' : pm === 'cod' ? 'COD' : pm === 'advance_easypaisa' ? 'EasyPaisa / JazzCash' : 'Bank Transfer'}
                </button>
              ))}
            </div>
            <div className="relative sm:w-56">
              <HiOutlineSearch size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Order ID, name, phone…"
                aria-label="Search orders"
                className="input !py-2.5 !pl-9"
              />
            </div>
          </div>
        </div>
        {hasFilters && (
          <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-xs text-ink-soft">
            <span>Showing filtered results</span>
            <button type="button" onClick={clearFilters} className="font-bold text-primary-600 hover:underline dark:text-primary-300">
              Clear filters
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <div className={SOFT_CARD}><LoadingState label="Fetching orders" /></div>
      ) : filteredOrders.length === 0 ? (
        <div className={SOFT_CARD}>
          <EmptyState
            icon={HiOutlineClipboardList}
            title={hasFilters ? 'No matching orders' : 'No orders yet'}
            description={hasFilters ? 'Try a different status, payment method, or search term.' : 'Orders will appear here as soon as customers check out.'}
            action={hasFilters ? <button type="button" onClick={clearFilters} className={BTN_SECONDARY}>Clear filters</button> : null}
          />
        </div>
      ) : (
        <div className={`${SOFT_CARD} overflow-hidden`}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-sm">
              <thead className="border-b border-line bg-surface-2/60 text-left">
                <tr>
                  {['Order', 'Customer', 'Total', 'Payment', 'Status', 'Placed', ''].map((head, i) => (
                    <th key={head || i} className="whitespace-nowrap px-4 py-3.5 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-faint first:pl-5 last:pr-5 last:text-right sm:first:pl-6 sm:last:pr-6">
                      {head}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="transition-colors hover:bg-surface-2/60">
                    <td className="whitespace-nowrap px-4 py-4 pl-5 sm:pl-6">
                      <p className="font-mono text-xs font-semibold text-ink">{order.order_id}</p>
                      <p className="mt-0.5 text-[11px] text-ink-faint">{order.item_count || 0} {(order.item_count || 0) === 1 ? 'item' : 'items'}</p>
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-semibold text-ink">{order.customer_name}</p>
                      <p className="mt-0.5 text-xs text-ink-faint">{order.customer_phone}</p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 font-semibold text-ink">{formatMoney(order.total)}</td>
                    <td className="whitespace-nowrap px-4 py-4">
                      <div className="flex flex-col items-start gap-1.5">
                        <Badge tone={order.payment_method === 'cod' ? 'neutral' : 'burgundy'}>
                          {order.payment_method === 'advance_easypaisa' ? 'EasyPaisa / JazzCash' : order.payment_method === 'advance_bank' ? 'Bank Transfer' : 'COD'}
                        </Badge>
                        {order.payment_method !== 'cod' && (
                          <Badge tone={paymentStatusTone(order.payment_status)} dot>{order.payment_status}</Badge>
                        )}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4">
                      <Badge tone={orderStatusTone(order.status)} dot>{order.status}</Badge>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-xs text-ink-soft">{formatDate(order.created_at)}</td>
                    <td className="whitespace-nowrap px-4 py-4 pr-5 text-right sm:pr-6">
                      <button
                        type="button"
                        onClick={() => viewOrder(order)}
                        disabled={detailLoading}
                        className={ICON_BTN}
                        aria-label={`View order ${order.order_id}`}
                        title="View order"
                      >
                        <HiEye size={17} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Order detail modal */}
      <AdminModal
        open={!!selected}
        onClose={() => setSelected(null)}
        eyebrow="Order detail"
        title={selected?.order_id || ''}
        subtitle={selected ? `Placed ${formatDateTime(selected.created_at)}` : ''}
        maxWidth="max-w-3xl"
        footer={<button type="button" onClick={() => setSelected(null)} className={BTN_SECONDARY}>Close</button>}
      >
        {selected && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={orderStatusTone(selected.status)} dot>{selected.status}</Badge>
              <Badge tone={selected.payment_method === 'cod' ? 'neutral' : 'burgundy'}>
                {paymentLabel(selected.payment_method)}
              </Badge>
              {selected.payment_method !== 'cod' && (
                <Badge tone={paymentStatusTone(selected.payment_status)} dot>{selected.payment_status}</Badge>
              )}
            </div>

            {/* Customer */}
            <section className="rounded-2xl border border-line bg-surface-2/50 p-4">
              <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.18em] text-ink-faint">Customer & delivery</p>
              <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-faint">Name</p>
                  <p className="mt-1 font-semibold text-ink">{selected.customer_name}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-faint">Phone</p>
                  <p className="mt-1 font-semibold text-ink">{selected.customer_phone}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-faint">Email</p>
                  <p className="mt-1 break-all text-ink-soft">{selected.customer_email || '—'}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-faint">WhatsApp</p>
                  <p className="mt-1 text-ink-soft">{selected.customer_whatsapp || '—'}</p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-faint">Shipping Address</p>
                  <p className="mt-1 text-ink-soft">
                    {selected.shipping_address}{selected.city ? `, ${selected.city}` : ''}
                  </p>
                </div>
                {selected.notes && (
                  <div className="sm:col-span-2">
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-faint">Notes</p>
                    <p className="mt-1 text-ink-soft">{selected.notes}</p>
                  </div>
                )}
              </div>
            </section>

            {/* Advance payment panel */}
            {selected.payment_method !== 'cod' && (
              <section className="rounded-2xl border border-luxury-gold/40 bg-luxury-gold/10 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="flex items-center gap-2 font-serif text-xl font-semibold text-ink">
                      <HiCash size={18} className="text-luxury-gold-deep dark:text-luxury-gold" />
                      {paymentLabel(selected.payment_method)}
                    </p>
                    <p className="mt-1 text-xs text-ink-soft">
                      Advance due: <span className="font-bold text-ink">{formatMoney(selected.advance_amount)}</span>
                      <span className="mx-1.5 text-ink-faint">·</span>
                      {selected.payment_status === 'verified' ? 'Payment verified' : 'Awaiting verification'}
                    </p>
                  </div>
                  <Badge tone={paymentStatusTone(selected.payment_status)} dot>{selected.payment_status}</Badge>
                </div>
                {selected.payment_receipt ? (
                  <div className="mt-4">
                    <p className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-faint">
                      <HiPhotograph size={14} /> Payment Receipt
                    </p>
                    <a href={selected.payment_receipt} target="_blank" rel="noopener noreferrer" className="group inline-block overflow-hidden rounded-xl border border-line bg-surface">
                      <img
                        src={selected.payment_receipt}
                        alt={`Payment receipt for ${selected.order_id}`}
                        className="max-h-44 w-auto object-contain transition-opacity group-hover:opacity-90"
                      />
                    </a>
                    <a href={selected.payment_receipt} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-bold text-primary-600 hover:underline dark:text-primary-300">
                      Open full receipt <HiOutlineExternalLink size={12} />
                    </a>
                  </div>
                ) : (
                  <p className="mt-3 rounded-xl border border-dashed border-line bg-surface px-3 py-2.5 text-xs text-ink-faint">No receipt uploaded yet.</p>
                )}
              </section>
            )}

            {/* Items */}
            {selected.items?.length > 0 && (
              <section>
                <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-ink-faint">Items</p>
                <div className="space-y-2">
                  {selected.items.map((line, i) => (
                    <div key={i} className="flex items-center gap-3 rounded-xl border border-line bg-surface-2/50 p-3">
                      {line.product_image ? (
                        <img src={line.product_image} alt="" className="h-12 w-12 shrink-0 rounded-lg border border-line object-cover" />
                      ) : null}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-ink">{line.product_name}</p>
                        <p className="mt-0.5 text-xs text-ink-faint">
                          Qty {line.quantity}
                          {line.size ? ` · Size ${line.size}` : ''}
                          {line.color ? ` · ${line.color}` : ''}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="whitespace-nowrap text-sm font-semibold text-ink">{formatMoney(line.price)}</p>
                        {line.discount_price != null && Number(line.discount_price) !== Number(line.price) && (
                          <p className="text-[11px] text-ink-faint line-through">{formatMoney(line.discount_price)}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Totals */}
            <section className="space-y-1.5 rounded-2xl border border-line bg-surface-2/50 p-4 text-sm">
              <div className="flex justify-between text-ink-soft">
                <span>Subtotal</span>
                <span className="font-semibold text-ink">{formatMoney(selected.subtotal || selected.total)}</span>
              </div>
              {Number(selected.discount_amount) > 0 && (
                <div className="flex justify-between text-ink-soft">
                  <span>Discount</span>
                  <span className="font-semibold text-primary-600 dark:text-primary-300">- {formatMoney(selected.discount_amount)}</span>
                </div>
              )}
              <div className="mt-1 flex items-center justify-between border-t border-line pt-2.5">
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-ink-soft">Total</span>
                <span className="font-serif text-2xl font-semibold text-ink">{formatMoney(selected.total)}</span>
              </div>
            </section>

            {/* Manage payment */}
            {selected.payment_method !== 'cod' && selected.payment_status !== 'verified' && (
              <section className="rounded-2xl border border-line p-4">
                <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-primary-600 dark:text-primary-400">Payment verification</p>
                <p className="mb-3 text-xs text-ink-soft">Confirm the advance transfer once you have checked the receipt.</p>
                <div className="flex flex-wrap gap-2">
                  {selected.payment_status === 'pending' && (
                    <button
                      type="button"
                      disabled={!!updating}
                      onClick={() => updateStatus(selected.id, null, 'received')}
                      className={BTN_SECONDARY}
                    >
                      <HiCash size={15} /> {updating === 'payment:received' ? 'Updating…' : 'Mark as Received'}
                    </button>
                  )}
                  {(selected.payment_status === 'received' || selected.payment_status === 'pending') && (
                    <button
                      type="button"
                      disabled={!!updating}
                      onClick={() => updateStatus(selected.id, null, 'verified')}
                      className={BTN_PRIMARY}
                    >
                      <HiBadgeCheck size={15} /> {updating === 'payment:verified' ? 'Verifying…' : 'Verify Payment'}
                    </button>
                  )}
                </div>
              </section>
            )}

            {/* Manage order status */}
            <section className="rounded-2xl border border-line p-4">
              <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-primary-600 dark:text-primary-400">Order status</p>
              <p className="mb-3 text-xs text-ink-soft">Move this order through the fulfilment flow.</p>
              <div className="flex flex-wrap gap-2">
                {ORDER_STATUSES.map((s) => {
                  const current = selected.status === s
                  const busy = updating === `status:${s}`
                  return (
                    <button
                      key={s}
                      type="button"
                      disabled={current || !!updating}
                      onClick={() => updateStatus(selected.id, s, null)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold capitalize transition-all duration-200 disabled:cursor-not-allowed ${
                        current
                          ? 'border-primary-600 bg-primary-600 text-white'
                          : s === 'cancelled'
                            ? 'border-rose-200 text-rose-600 hover:bg-rose-50 dark:border-rose-700/40 dark:hover:bg-rose-500/10'
                            : 'border-line bg-surface text-ink-soft hover:border-primary-200 hover:bg-primary-50 hover:text-primary-600 dark:hover:bg-primary-950/40 dark:hover:text-primary-300'
                      }`}
                    >
                      {statusIcon(s)}
                      {busy ? 'Saving…' : s}
                    </button>
                  )
                })}
              </div>
            </section>
          </div>
        )}
      </AdminModal>
    </motion.div>
  )
}
