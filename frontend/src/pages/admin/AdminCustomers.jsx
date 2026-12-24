import { useState, useEffect, useCallback, useMemo } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import {
  HiPencil, HiMail, HiPhone, HiOutlineRefresh, HiOutlineUsers,
  HiOutlineIdentification, HiOutlineChatAlt2, HiOutlineCalendar,
  HiOutlineShoppingBag, HiOutlineCurrencyDollar, HiBan, HiCheckCircle,
  HiOutlineSearch, HiOutlineLocationMarker, HiOutlineKey, HiLockClosed,
} from 'react-icons/hi'
import api from '../../utils/api'
import { validateEmail } from '../../utils/emailValidation'
import PasswordToggle from '../../components/ui/PasswordToggle'
import {
  SOFT_CARD, BTN_PRIMARY, BTN_SECONDARY, PageHeader, LoadingState, ErrorNote,
  EmptyState, Badge, AdminModal, formatMoney, formatDate, formatDateTime, getApiError,
  fetchAllPages, ICON_BTN, BTN_GHOST,
} from './adminUi'

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [editModal, setEditModal] = useState(false)
  const [editForm, setEditForm] = useState({})
  const [editError, setEditError] = useState('')
  const [saving, setSaving] = useState(false)
  const [toggling, setToggling] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const fetchCustomers = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await fetchAllPages('/dashboard/customers/')
      setCustomers(data)
    } catch (err) {
      setError(getApiError(err, 'Could not load customers.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchCustomers() }, [fetchCustomers])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return customers
    return customers.filter((c) =>
      c.username?.toLowerCase().includes(q) ||
      c.email?.toLowerCase().includes(q) ||
      c.phone?.toLowerCase().includes(q)
    )
  }, [customers, search])

  const viewCustomer = (customer) => {
    setSelected(customer)
    setEditModal(false)
  }

  const openEdit = () => {
    setEditError('')
    setShowPassword(false)
    setEditForm({
      username: selected.username || '',
      email: selected.email || '',
      first_name: selected.first_name || '',
      last_name: selected.last_name || '',
      phone: selected.phone || '',
      whatsapp: selected.whatsapp || '',
      address: selected.address || '',
      city: selected.city || '',
      is_active: selected.is_active ?? true,
      new_password: '',
      confirm_password: '',
    })
    setEditModal(true)
  }

  const handleUpdate = async (e) => {
    e.preventDefault()
    setEditError('')
    if (!editForm.username?.trim()) {
      setEditError('Username is required.')
      return
    }
    const { email: cleanEmail, error: emailProblem } = validateEmail(editForm.email)
    if (emailProblem) {
      setEditError(emailProblem)
      toast.error(emailProblem)
      return
    }
    const wantsPassword = Boolean(editForm.new_password || editForm.confirm_password)
    if (wantsPassword) {
      if (editForm.new_password.length < 8) {
        setEditError('New password must be at least 8 characters long.')
        return
      }
      if (editForm.new_password !== editForm.confirm_password) {
        setEditError('New password and confirmation do not match.')
        return
      }
    }
    setSaving(true)
    try {
      const payload = {
        username: editForm.username.trim(),
        email: cleanEmail,
        first_name: editForm.first_name || '',
        last_name: editForm.last_name || '',
        phone: editForm.phone || '',
        whatsapp: editForm.whatsapp || '',
        address: editForm.address || '',
        city: editForm.city || '',
        is_active: editForm.is_active ?? true,
      }
      const { data } = await api.patch(`/dashboard/customers/${selected.id}/`, payload)
      if (wantsPassword) {
        await api.post(`/dashboard/customers/${selected.id}/password/`, {
          new_password: editForm.new_password,
        })
      }
      setSelected(data)
      setEditModal(false)
      toast.success(wantsPassword ? 'Customer and password updated' : 'Customer updated')
      fetchCustomers()
    } catch (err) {
      const message = getApiError(err, 'Could not update this customer.')
      setEditError(message)
      toast.error(message)
    } finally {
      setSaving(false)
    }
  }

  const toggleActive = async (customer) => {
    setToggling(true)
    try {
      const { data } = await api.patch(`/dashboard/customers/${customer.id}/`, { is_active: !customer.is_active })
      setSelected((prev) => (prev?.id === customer.id ? { ...prev, ...data } : prev))
      toast.success(data.is_active ? 'Customer activated' : 'Customer deactivated')
      fetchCustomers()
    } catch (err) {
      toast.error(getApiError(err, 'Could not update this customer.'))
    } finally {
      setToggling(false)
    }
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <PageHeader
        eyebrow="Clientele"
        title="Customers"
        subtitle="The people who shop with HR’s Hub — their details, orders and account access."
        actions={
          <>
            <Badge tone="gold" dot>{customers.length} total</Badge>
            <button type="button" onClick={fetchCustomers} disabled={loading} className={BTN_SECONDARY} aria-label="Refresh customers">
              <HiOutlineRefresh size={15} className={loading ? 'animate-spin' : ''} /> Refresh
            </button>
          </>
        }
      />

      {error && <ErrorNote message={error} onRetry={fetchCustomers} />}

      {/* Toolbar */}
      <div className={`${SOFT_CARD} mb-5 flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5`}>
        <div className="relative w-full sm:max-w-md">
          <HiOutlineSearch size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint" />
          <input
            type="search"
            placeholder="Search customers by name, email or phone…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search customers"
            className="input !py-2.5 !pl-10"
          />
        </div>
        {search && (
          <button type="button" onClick={() => setSearch('')} className={BTN_GHOST}>
            Clear search
          </button>
        )}
      </div>

      {loading ? (
        <div className={SOFT_CARD}><LoadingState label="Fetching customers" /></div>
      ) : filtered.length === 0 ? (
        <div className={SOFT_CARD}>
          <EmptyState
            icon={HiOutlineUsers}
            title={search ? 'No matching customers' : 'No customers yet'}
            description={search ? 'Try a different name, email or phone number.' : 'Registered shoppers will appear here once they create an account.'}
            action={search ? <button type="button" onClick={() => setSearch('')} className={BTN_SECONDARY}>Clear search</button> : null}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((customer, i) => (
            <motion.button
              type="button"
              key={customer.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.03, 0.3) }}
              onClick={() => viewCustomer(customer)}
              className={`${SOFT_CARD} group min-w-0 w-full cursor-pointer p-5 text-left transition-all duration-300 hover:-translate-y-0.5 hover:shadow-card`}
            >
              <div className="mb-4 flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gradient-to-br from-primary-500 via-primary-600 to-primary-900 font-serif text-lg font-bold text-white shadow-soft">
                    {customer.username?.charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-ink">{customer.username}</p>
                    <p className="truncate text-xs text-ink-faint">{customer.email || 'No email'}</p>
                  </div>
                </div>
                <Badge tone={customer.is_active ? 'sage' : 'rose'} dot>
                  {customer.is_active ? 'Active' : 'Inactive'}
                </Badge>
              </div>
              <div className="space-y-1.5 text-xs text-ink-soft">
                {customer.phone && (
                  <p className="flex items-center gap-2"><HiPhone size={14} className="text-ink-faint" /> {customer.phone}</p>
                )}
                <p className="flex items-center gap-2"><HiOutlineShoppingBag size={14} className="text-ink-faint" /> {customer.order_count || 0} orders</p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-[11px]">
                <span className="font-semibold text-primary-600 dark:text-primary-300">
                  {formatMoney(customer.total_spent || 0)} spent
                </span>
                <span className="text-ink-faint">Joined {formatDate(customer.date_joined)}</span>
              </div>
            </motion.button>
          ))}
        </div>
      )}

      {/* Customer detail modal */}
      <AdminModal
        open={!!selected && !editModal}
        onClose={() => setSelected(null)}
        eyebrow="Customer profile"
        title={selected?.username || ''}
        subtitle={selected?.date_joined ? `Member since ${formatDate(selected.date_joined)}` : ''}
        maxWidth="max-w-xl"
        footer={
          selected && (
            <>
              <button
                type="button"
                onClick={() => toggleActive(selected)}
                disabled={toggling}
                className={`inline-flex items-center justify-center gap-2 rounded-full border px-4 py-2.5 text-xs font-bold uppercase tracking-[0.14em] transition-all disabled:opacity-50 ${
                  selected.is_active
                    ? 'border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 dark:border-rose-700/40 dark:bg-rose-500/10 dark:text-rose-300'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-700/40 dark:bg-emerald-500/10 dark:text-emerald-300'
                }`}
              >
                {selected.is_active ? <HiBan size={14} /> : <HiCheckCircle size={14} />}
                {toggling ? 'Saving…' : selected.is_active ? 'Deactivate' : 'Activate'}
              </button>
              <button type="button" onClick={openEdit} className={BTN_PRIMARY}>
                <HiPencil size={14} /> Edit Details
              </button>
            </>
          )
        }
      >
        {selected && (
          <div className="space-y-5">
            <div className="flex items-center gap-4 rounded-2xl border border-line bg-surface-2/50 p-4">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-gradient-to-br from-primary-500 via-primary-600 to-primary-900 font-serif text-2xl font-bold text-white shadow-soft">
                {selected.username?.charAt(0).toUpperCase()}
              </span>
              <div className="min-w-0">
                <h3 className="truncate font-serif text-xl font-semibold text-ink">{selected.username}</h3>
                <div className="mt-1.5">
                  <Badge tone={selected.is_active ? 'sage' : 'rose'} dot>
                    {selected.is_active ? 'Active account' : 'Deactivated'}
                  </Badge>
                </div>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { label: 'Full Name', value: selected.full_name || [selected.first_name, selected.last_name].filter(Boolean).join(' ') || '—', icon: HiOutlineIdentification },
                { label: 'Email', value: selected.email || '—', icon: HiMail },
                { label: 'Phone', value: selected.phone || '—', icon: HiPhone },
                { label: 'WhatsApp', value: selected.whatsapp || '—', icon: HiOutlineChatAlt2 },
                { label: 'City', value: selected.city || '—', icon: HiOutlineLocationMarker },
                { label: 'Orders', value: String(selected.order_count || 0), icon: HiOutlineShoppingBag },
                { label: 'Total Spent', value: formatMoney(selected.total_spent || 0), icon: HiOutlineCurrencyDollar },
                { label: 'Joined', value: formatDate(selected.date_joined), icon: HiOutlineCalendar },
                { label: 'Last Login', value: selected.last_login ? formatDateTime(selected.last_login) : 'Never', icon: HiOutlineCalendar },
              ].map(({ label, value, icon: Icon }) => (
                <div key={label} className="rounded-xl border border-line bg-surface-2/40 px-3.5 py-3">
                  <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-faint">
                    <Icon size={13} /> {label}
                  </p>
                  <p className="mt-1 break-words text-sm font-semibold text-ink">{value}</p>
                </div>
              ))}
              <div className="rounded-xl border border-line bg-surface-2/40 px-3.5 py-3 sm:col-span-2">
                <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-faint">
                  <HiOutlineLocationMarker size={13} /> Saved Address
                </p>
                <p className="mt-1 whitespace-pre-line break-words text-sm font-semibold text-ink">
                  {selected.address || '—'}
                </p>
              </div>
            </div>

            <div>
              <p className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-ink-faint">
                <HiOutlineShoppingBag size={14} /> Order History
              </p>
              {selected.orders?.length > 0 ? (
                <div className="space-y-2.5">
                  {selected.orders.map((order) => (
                    <div key={order.id} className="rounded-xl border border-line bg-surface-2/40 p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-mono text-xs font-bold text-ink">{order.order_id}</p>
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge tone={order.status === 'delivered' ? 'sage' : order.status === 'cancelled' ? 'rose' : 'gold'}>
                            {order.status}
                          </Badge>
                          <span className="text-sm font-semibold text-ink">{formatMoney(order.total)}</span>
                        </div>
                      </div>
                      <p className="mt-1.5 text-[11px] text-ink-faint">
                        {formatDateTime(order.created_at)} · {order.item_count || 0} {(order.item_count || 0) === 1 ? 'item' : 'items'}
                      </p>
                      {order.shipping_address && (
                        <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">
                          {order.shipping_address}{order.city ? `, ${order.city}` : ''}
                        </p>
                      )}
                      {order.items?.length > 0 && (
                        <div className="mt-2 space-y-1 border-t border-line pt-2">
                          {order.items.map((line, i) => (
                            <p key={i} className="text-[11px] text-ink-soft">
                              {line.product_name} × {line.quantity}
                              {line.size ? ` · Size ${line.size}` : ''}
                              {line.color ? ` · ${line.color}` : ''}
                            </p>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="rounded-xl border border-dashed border-line px-4 py-4 text-xs text-ink-faint">
                  No orders yet for this customer.
                </p>
              )}
            </div>
          </div>
        )}
      </AdminModal>

      {/* Edit customer modal */}
      <AdminModal
        open={editModal}
        onClose={() => { if (!saving) setEditModal(false) }}
        eyebrow="Clientele"
        title="Edit Customer"
        subtitle={selected ? `Update details for ${selected.username}` : ''}
        maxWidth="max-w-lg"
        footer={
          <>
            <button type="button" onClick={() => setEditModal(false)} disabled={saving} className={BTN_SECONDARY}>Cancel</button>
            <button type="submit" form="admin-customer-form" disabled={saving} className={BTN_PRIMARY}>
              {saving ? 'Saving…' : 'Save Changes'}
            </button>
          </>
        }
      >
        <form id="admin-customer-form" onSubmit={handleUpdate} className="space-y-4" noValidate>
          {editError && (
            <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium leading-relaxed text-rose-700 dark:border-rose-700/30 dark:bg-rose-500/10 dark:text-rose-300">
              {editError}
            </p>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="cust-first-name">First Name</label>
              <input
                id="cust-first-name"
                value={editForm.first_name || ''}
                onChange={(e) => setEditForm({ ...editForm, first_name: e.target.value })}
                className="input"
              />
            </div>
            <div>
              <label className="label" htmlFor="cust-last-name">Last Name</label>
              <input
                id="cust-last-name"
                value={editForm.last_name || ''}
                onChange={(e) => setEditForm({ ...editForm, last_name: e.target.value })}
                className="input"
              />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="cust-username">Username *</label>
            <div className="relative">
              <HiOutlineIdentification size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint" />
              <input
                id="cust-username"
                value={editForm.username || ''}
                onChange={(e) => { setEditForm({ ...editForm, username: e.target.value }); if (editError) setEditError('') }}
                className="input !pl-11"
                required
              />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="cust-email">Email *</label>
            <div className="relative">
              <HiMail size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint" />
              <input
                id="cust-email"
                type="email"
                value={editForm.email || ''}
                onChange={(e) => { setEditForm({ ...editForm, email: e.target.value }); if (editError) setEditError('') }}
                className="input !pl-11"
                aria-invalid={!!editError}
              />
            </div>
            <p className="mt-1.5 text-[11px] text-ink-faint">Disposable and undeliverable email addresses are rejected.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="cust-phone">Phone</label>
              <div className="relative">
                <HiPhone size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint" />
                <input
                  id="cust-phone"
                  value={editForm.phone || ''}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  className="input !pl-11"
                />
              </div>
            </div>
            <div>
              <label className="label" htmlFor="cust-whatsapp">WhatsApp</label>
              <div className="relative">
                <HiOutlineChatAlt2 size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint" />
                <input
                  id="cust-whatsapp"
                  value={editForm.whatsapp || ''}
                  onChange={(e) => setEditForm({ ...editForm, whatsapp: e.target.value })}
                  className="input !pl-11"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="label" htmlFor="cust-address">Address</label>
            <div className="relative">
              <HiOutlineLocationMarker size={17} className="pointer-events-none absolute left-4 top-4 text-ink-faint" />
              <textarea
                id="cust-address"
                rows={2}
                value={editForm.address || ''}
                onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                className="input !pl-11 resize-none"
                placeholder="House #, street, area…"
              />
            </div>
          </div>
          <div className="sm:max-w-xs">
            <label className="label" htmlFor="cust-city">City</label>
            <input
              id="cust-city"
              value={editForm.city || ''}
              onChange={(e) => setEditForm({ ...editForm, city: e.target.value })}
              className="input"
              placeholder="e.g. Lahore"
            />
          </div>

          <div className="rounded-xl border border-line bg-surface-2/40 p-3.5">
            <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-ink-faint">
              <HiOutlineKey size={14} /> Change Password
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="cust-new-password">New Password</label>
                <div className="relative">
                  <HiLockClosed size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint" />
                  <input
                    id="cust-new-password"
                    type={showPassword ? 'text' : 'password'}
                    value={editForm.new_password || ''}
                    onChange={(e) => { setEditForm({ ...editForm, new_password: e.target.value }); if (editError) setEditError('') }}
                    className="input !pl-11 !pr-12"
                    placeholder="Leave blank to keep current"
                    autoComplete="new-password"
                  />
                  <PasswordToggle visible={showPassword} onToggle={() => setShowPassword((v) => !v)} />
                </div>
              </div>
              <div>
                <label className="label" htmlFor="cust-confirm-password">Confirm Password</label>
                <div className="relative">
                  <HiLockClosed size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint" />
                  <input
                    id="cust-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    value={editForm.confirm_password || ''}
                    onChange={(e) => { setEditForm({ ...editForm, confirm_password: e.target.value }); if (editError) setEditError('') }}
                    className="input !pl-11 !pr-12"
                    placeholder="Repeat new password"
                    autoComplete="new-password"
                  />
                </div>
              </div>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-ink-faint">
              Leave both fields blank to keep the current password. Minimum 8 characters.
            </p>
          </div>
        </form>
      </AdminModal>
    </motion.div>
  )
}
