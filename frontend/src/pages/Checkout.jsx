import { useState, useEffect, useRef } from 'react'
import { useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import {
  HiOutlineUser, HiOutlineMail, HiOutlinePhone, HiOutlineChatAlt2,
  HiOutlineLocationMarker, HiOutlineDocumentText, HiOutlineCamera,
  HiOutlineShieldCheck, HiOutlineTruck, HiOutlineExclamationCircle,
  HiOutlineArrowRight, HiOutlineSparkles, HiOutlineX,
} from 'react-icons/hi'
import api from '../utils/api'
import Seo from '../components/seo/Seo'

const paymentMethods = [
  { value: 'advance_easypaisa', label: '50% Advance via EasyPaisa / JazzCash', desc: 'Send 50% payment & upload receipt' },
  { value: 'advance_bank', label: '50% Advance via Bank Transfer', desc: 'Bank transfer & upload receipt' },
]

const money = (n) => Number(n || 0).toLocaleString('en-PK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

const findStockIssue = (items) => {
  const totals = new Map()
  const sample = new Map()
  items.forEach((item) => {
    if (item.product == null) return
    totals.set(item.product, (totals.get(item.product) || 0) + Number(item.quantity || 0))
    if (!sample.has(item.product)) sample.set(item.product, item)
  })
  for (const [productId, quantity] of totals.entries()) {
    const item = sample.get(productId)
    if (item.stock === null || item.stock === undefined) continue
    const stock = Math.max(0, Math.floor(Number(item.stock)))
    if (Number.isFinite(stock) && quantity > stock) {
      return { name: item.name, stock, quantity }
    }
  }
  return null
}

const firstApiError = (data) => {
  if (!data) return ''
  if (typeof data === 'string') return data
  if (Array.isArray(data)) {
    for (const value of data) {
      const message = firstApiError(value)
      if (message) return message
    }
    return ''
  }
  if (typeof data === 'object') {
    if (data.detail) return firstApiError(data.detail)
    if (data.error) return firstApiError(data.error)
    for (const value of Object.values(data)) {
      const message = firstApiError(value)
      if (message) return message
    }
  }
  return ''
}

export default function Checkout() {
  const { items, total } = useSelector((s) => s.cart)
  const { user } = useSelector((s) => s.auth)
  const navigate = useNavigate()
  const formRef = useRef(null)
  const [loading, setLoading] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState('advance_easypaisa')
  const [receiptFile, setReceiptFile] = useState(null)
  const [receiptPreview, setReceiptPreview] = useState(null)
  const [accounts, setAccounts] = useState(null)
  const [form, setForm] = useState({
    customer_name: '', customer_email: '', customer_phone: '',
    customer_whatsapp: '', shipping_address: '', city: '', notes: '',
  })

  useEffect(() => {
    if (items.length === 0) navigate('/cart', { replace: true })
    api.get('/orders/payment-accounts/').then(({ data }) => setAccounts(data)).catch(() => {})
  }, [items, navigate])

  useEffect(() => {
    if (!user) return
    setForm((prev) => ({
      ...prev,
      customer_name: prev.customer_name || [user.first_name, user.last_name].filter(Boolean).join(' ') || user.username || '',
      customer_email: prev.customer_email || user.email || '',
      customer_phone: prev.customer_phone || user.phone || '',
      customer_whatsapp: prev.customer_whatsapp || user.whatsapp || '',
      shipping_address: prev.shipping_address || user.address || '',
      city: prev.city || user.city || '',
    }))
  }, [user])

  const SHIPPING_FEE = 300
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0)
  const productDiscount = subtotal - total
  const orderTotal = total + SHIPPING_FEE
  const totalDiscount = productDiscount
  const advanceAmount = (orderTotal * 0.5).toFixed(2)
  const remainingAmount = (orderTotal * 0.5).toFixed(2)
  const stockIssue = findStockIssue(items)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleReceipt = (e) => {
    const file = e.target.files[0]
    if (file) {
      setReceiptFile(file)
      setReceiptPreview(URL.createObjectURL(file))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.customer_name || !form.customer_phone || !form.shipping_address) {
      return toast.error('Please fill in all required fields')
    }
    if (items.length === 0) return toast.error('Your cart is empty')
    if (stockIssue) {
      return toast.error(stockIssue.stock <= 0
        ? `${stockIssue.name} is out of stock. Please update your bag.`
        : `Only ${stockIssue.stock} in stock for ${stockIssue.name}. Please update your bag.`)
    }
    if (!receiptFile) {
      return toast.error('Please upload payment receipt')
    }
    setLoading(true)
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k, v]) => fd.append(k, v))
      fd.append('subtotal', subtotal)
      fd.append('discount_amount', totalDiscount)
      fd.append('total', orderTotal)
      fd.append('payment_method', paymentMethod)
      fd.append('advance_amount', advanceAmount)
      if (receiptFile) fd.append('payment_receipt', receiptFile)
      items.forEach((item, idx) => {
        if (item.product) fd.append(`items[${idx}]product`, item.product)
        fd.append(`items[${idx}]product_name`, item.name)
        if (item.image) fd.append(`items[${idx}]product_image`, item.image)
        fd.append(`items[${idx}]size`, item.size || '')
        fd.append(`items[${idx}]color`, item.color || '')
        fd.append(`items[${idx}]quantity`, item.quantity)
        fd.append(`items[${idx}]price`, item.price)
        if (item.discountPrice) fd.append(`items[${idx}]discount_price`, item.discountPrice)
      })

      const { data } = await api.post('/orders/create/', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      navigate(`/order-success/${data.order_id}`)
    } catch (err) {
      toast.error(firstApiError(err.response?.data) || 'Order failed. Please try again.')
    } finally { setLoading(false) }
  }

  if (items.length === 0) return null

  const currentAccount = paymentMethod === 'advance_easypaisa' ? accounts?.easypaisa
    : paymentMethod === 'advance_bank' ? accounts?.bank
    : accounts?.easypaisa

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <Seo title="Secure Checkout – HR’s Hub" robots="noindex, nofollow" />
      {/* Header */}
      <div className="mb-8">
        <nav className="flex items-center gap-2 text-xs font-semibold text-ink-faint" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-primary-600">Home</Link>
          <span>/</span>
          <Link to="/cart" className="hover:text-primary-600">Bag</Link>
          <span>/</span>
          <span className="text-ink-soft">Checkout</span>
        </nav>
        <div className="mt-4">
          <span className="section-eyebrow"><HiOutlineSparkles size={14} /> Almost there</span>
          <h1 className="mt-2.5 font-serif text-3xl font-semibold text-ink sm:text-4xl">Secure Checkout</h1>
          <p className="mt-1.5 text-sm text-ink-soft">
            Complete your details, send the 50% advance, and upload your receipt — we’ll verify and dispatch.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
        <motion.form
          ref={formRef}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          onSubmit={handleSubmit}
          className="w-full min-w-0 space-y-6 lg:col-span-3"
          encType="multipart/form-data"
        >
          {/* Contact */}
          <section className="min-w-0 rounded-2xl border border-line bg-surface p-6 shadow-soft sm:p-7">
            <div className="mb-5 flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary-50 font-serif text-base font-bold text-primary-600 dark:bg-primary-950/50 dark:text-primary-300">1</span>
              <div>
                <h2 className="font-serif text-xl font-semibold text-ink">Contact Information</h2>
                <p className="text-xs text-ink-soft">We’ll use this to confirm your order</p>
              </div>
            </div>
            <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="co-name">Full Name *</label>
                <div className="relative">
                  <HiOutlineUser size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint" />
                  <input id="co-name" type="text" name="customer_name" value={form.customer_name} onChange={handleChange} placeholder="Your full name" className="input !pl-11" required />
                </div>
              </div>
              <div>
                <label className="label" htmlFor="co-email">Email</label>
                <div className="relative">
                  <HiOutlineMail size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint" />
                  <input id="co-email" type="email" name="customer_email" value={form.customer_email} onChange={handleChange} placeholder="you@example.com" className="input !pl-11" />
                </div>
              </div>
              <div>
                <label className="label" htmlFor="co-phone">Phone Number *</label>
                <div className="relative">
                  <HiOutlinePhone size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint" />
                  <input id="co-phone" type="tel" name="customer_phone" value={form.customer_phone} onChange={handleChange} placeholder="03XX XXXXXXX" className="input !pl-11" required />
                </div>
              </div>
              <div>
                <label className="label" htmlFor="co-whatsapp">WhatsApp Number</label>
                <div className="relative">
                  <HiOutlineChatAlt2 size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint" />
                  <input id="co-whatsapp" type="tel" name="customer_whatsapp" value={form.customer_whatsapp} onChange={handleChange} placeholder="03XX XXXXXXX" className="input !pl-11" />
                </div>
              </div>
            </div>
          </section>

          {/* Shipping */}
          <section className="min-w-0 rounded-2xl border border-line bg-surface p-6 shadow-soft sm:p-7">
            <div className="mb-5 flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary-50 font-serif text-base font-bold text-primary-600 dark:bg-primary-950/50 dark:text-primary-300">2</span>
              <div>
                <h2 className="font-serif text-xl font-semibold text-ink">Shipping Address</h2>
                <p className="text-xs text-ink-soft">Flat PKR 300 delivery nationwide</p>
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <label className="label" htmlFor="co-address">Complete Address *</label>
                <div className="relative">
                  <HiOutlineLocationMarker size={17} className="pointer-events-none absolute left-4 top-4 text-ink-faint" />
                  <textarea id="co-address" name="shipping_address" value={form.shipping_address} onChange={handleChange} rows={3} placeholder="House #, street, area…" className="input !pl-11 resize-none" required />
                </div>
              </div>
              <div className="sm:max-w-xs">
                <label className="label" htmlFor="co-city">City</label>
                <input id="co-city" type="text" name="city" value={form.city} onChange={handleChange} placeholder="e.g. Lahore" className="input" />
              </div>
              <div>
                <label className="label" htmlFor="co-notes">Order Notes <span className="font-medium normal-case tracking-normal text-ink-faint">(optional)</span></label>
                <textarea id="co-notes" name="notes" value={form.notes} onChange={handleChange} rows={2} placeholder="Any special requests?" className="input resize-none" />
              </div>
            </div>
          </section>

          {/* Payment */}
          <section className="min-w-0 rounded-2xl border border-line bg-surface p-6 shadow-soft sm:p-7">
            <div className="mb-5 flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary-50 font-serif text-base font-bold text-primary-600 dark:bg-primary-950/50 dark:text-primary-300">3</span>
              <div>
                <h2 className="font-serif text-xl font-semibold text-ink">Payment Method</h2>
                <p className="text-xs text-ink-soft">Pay 50% now, remaining 50% on delivery</p>
              </div>
            </div>

            <div className="min-w-0 space-y-3">
              {paymentMethods.map((pm) => {
                const active = paymentMethod === pm.value
                return (
                  <label
                    key={pm.value}
                    onClick={() => setPaymentMethod(pm.value)}
                    className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-all ${
                      active
                        ? 'border-primary-500 bg-primary-50/60 ring-2 ring-primary-500/20 dark:bg-primary-950/40'
                        : 'border-line hover:border-primary-200 hover:bg-surface-2/60'
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment_method"
                      value={pm.value}
                      checked={active}
                      onChange={() => {}}
                      className="mt-1 accent-primary-600"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-ink">{pm.label}</p>
                      <p className="mt-0.5 text-xs text-ink-soft">{pm.desc}</p>
                    </div>
                  </label>
                )
              })}
            </div>

            <AnimatePresence initial={false}>
              {currentAccount && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.25 }}
                  className="overflow-hidden"
                >
                  <div className="mt-4 space-y-4 rounded-2xl border border-amber-200 bg-amber-50 p-5 dark:border-amber-500/30 dark:bg-amber-500/10">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="text-sm font-bold text-amber-800 dark:text-amber-200">
                        Send <span className="font-serif text-2xl text-amber-900 dark:text-amber-100">PKR {advanceAmount}</span>
                      </p>
                      <span className="rounded-full bg-amber-100 px-3 py-1 text-[11px] font-bold text-amber-800 dark:bg-amber-500/15 dark:text-amber-200">
                        50% of PKR {money(orderTotal)}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-amber-700 dark:text-amber-300/85">
                      Remaining PKR {remainingAmount} will be collected on delivery.
                    </p>

                    <div className="space-y-1.5 rounded-xl bg-white/70 p-4 text-sm text-amber-900 dark:bg-amber-950/25 dark:text-amber-100">
                      {paymentMethod === 'advance_easypaisa' && (
                        <>
                          <div className="flex justify-between gap-3"><span className="font-semibold">JazzCash</span><span>{accounts?.easypaisa?.number || '03257163224'}</span></div>
                          <div className="flex justify-between gap-3"><span className="font-semibold">EasyPaisa</span><span>{accounts?.easypaisa?.number || '03257163224'}</span></div>
                          <div className="flex justify-between gap-3"><span className="font-semibold">NayaPay</span><span>{accounts?.easypaisa?.number || '03257163224'}</span></div>
                          <div className="flex justify-between gap-3"><span className="font-semibold">Account Holder</span><span>{accounts?.easypaisa?.holder || 'Muhammed Haider'}</span></div>
                        </>
                      )}
                      {paymentMethod === 'advance_bank' && (
                        <>
                          <div className="flex justify-between gap-3"><span className="font-semibold">Bank</span><span>{accounts?.bank?.bank_name}</span></div>
                          <div className="flex justify-between gap-3"><span className="font-semibold">Account Title</span><span>{accounts?.bank?.account_title}</span></div>
                          <div className="flex justify-between gap-3"><span className="font-semibold">Account #</span><span>{accounts?.bank?.account_number}</span></div>
                          {accounts?.bank?.iban && (
                            <div className="flex justify-between gap-3"><span className="font-semibold">IBAN</span><span className="break-all text-right">{accounts?.bank?.iban}</span></div>
                          )}
                        </>
                      )}
                    </div>

                    <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs font-medium leading-relaxed text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
                      <HiOutlineExclamationCircle size={17} className="mt-0.5 shrink-0" />
                      <span>Server payment verification may be delayed. In case of delay, please use Bank Transfer or contact us on WhatsApp. Your order will only ship after payment is confirmed.</span>
                    </div>

                    {/* Receipt upload */}
                    <div>
                      <label className="label !text-amber-900 dark:!text-amber-100">Upload Payment Receipt / Screenshot *</label>
                      <div className="flex flex-wrap items-center gap-3">
                        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-amber-300 bg-white/80 px-4 py-2.5 text-xs font-bold text-amber-800 shadow-soft transition-colors hover:bg-white dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-200 dark:hover:bg-amber-950/50">
                          <HiOutlineCamera size={17} /> {receiptFile ? 'Change Receipt' : 'Choose Receipt Image'}
                          <input type="file" accept="image/*" onChange={handleReceipt} className="sr-only" />
                        </label>
                        {receiptFile && <span className="max-w-[12rem] truncate text-[11px] font-medium text-amber-700 dark:text-amber-300">{receiptFile.name}</span>}
                      </div>
                      {receiptPreview && (
                        <div className="relative mt-3 inline-block">
                          <img src={receiptPreview} alt="Receipt preview" className="h-28 w-28 rounded-2xl border-2 border-amber-300 object-cover shadow-soft dark:border-amber-500/40" />
                          <button
                            type="button"
                            onClick={() => { setReceiptFile(null); setReceiptPreview(null) }}
                            className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-red-500 text-white shadow"
                            aria-label="Remove receipt image"
                          >
                            <HiOutlineX size={13} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </section>

          <button type="submit" disabled={loading} className="btn-primary group w-full !py-4 text-base disabled:opacity-60 sm:text-lg">
            {loading ? 'Processing…' : <>Place Order – PKR {money(total + SHIPPING_FEE)} <HiOutlineArrowRight size={19} className="transition-transform group-hover:translate-x-1" /></>}
          </button>
          <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-ink-faint">
            <HiOutlineShieldCheck size={14} /> Your details are only used to process and deliver this order.
          </p>
        </motion.form>

        {/* Summary */}
        <motion.aside
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.08 }}
          className="lg:col-span-2"
        >
          <div className="sticky top-32 space-y-5 rounded-[1.9rem] border border-line bg-surface p-6 shadow-card sm:p-7">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-semibold text-ink">Order Summary</h2>
              <Link to="/cart" className="text-xs font-semibold text-primary-600 hover:underline dark:text-primary-400">Edit bag</Link>
            </div>

            {stockIssue && (
              <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-semibold text-red-600 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
                {stockIssue.stock <= 0
                  ? `${stockIssue.name} is out of stock.`
                  : `Only ${stockIssue.stock} in stock for ${stockIssue.name}.`}{' '}
                <Link to="/cart" className="underline">Update your bag</Link>
              </p>
            )}

            <div className="max-h-72 space-y-3 overflow-y-auto pr-1 no-scrollbar">
              {items.map((item) => (
                <div key={item.cartKey} className="flex gap-3">
                  <div className="h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-surface-2">
                    {item.image ? (
                      <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                    ) : (
                      <span className="grid h-full w-full place-items-center font-serif text-base font-bold text-primary-400">HR</span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink">{item.name}</p>
                    <p className="mt-0.5 text-[11px] text-ink-faint">
                      Qty {item.quantity}{item.size ? ` · ${item.size}` : ''}{item.color ? ` · ${item.color}` : ''}
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-ink">PKR {money((item.discountPrice || item.price) * item.quantity)}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="h-px bg-line" />

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between"><span className="text-ink-soft">Subtotal</span><span className="font-medium text-ink">PKR {money(subtotal)}</span></div>
              {productDiscount > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400"><span>Discount</span><span>− PKR {money(productDiscount)}</span></div>
              )}
              <div className="flex justify-between"><span className="text-ink-soft">Shipping</span><span className="font-medium text-ink">PKR {money(SHIPPING_FEE)}</span></div>
              <div className="flex justify-between rounded-xl bg-amber-50 px-3 py-2 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
                <span className="font-semibold">Advance (50%)</span><span className="font-bold">PKR {advanceAmount}</span>
              </div>
              <div className="flex justify-between text-ink-soft"><span>Remaining on Delivery</span><span className="font-semibold text-ink">PKR {remainingAmount}</span></div>
              <div className="h-px bg-line" />
              <div className="flex items-baseline justify-between">
                <span className="text-base font-bold text-ink">Total</span>
                <span className="font-serif text-2xl font-bold text-primary-600 dark:text-primary-400">PKR {money(orderTotal)}</span>
              </div>
            </div>

            <div className="space-y-2 rounded-2xl bg-surface-2 p-4 text-[11px] leading-relaxed text-ink-soft">
              <p className="flex items-start gap-2"><HiOutlineTruck size={15} className="mt-0.5 shrink-0 text-primary-600 dark:text-primary-300" /> Flat PKR 300 shipping across Pakistan.</p>
              <p className="flex items-start gap-2"><HiOutlineShieldCheck size={15} className="mt-0.5 shrink-0 text-primary-600 dark:text-primary-300" /> Send PKR {advanceAmount} advance & upload receipt. Pay PKR {remainingAmount} on delivery.</p>
              <p className="flex items-start gap-2"><HiOutlineChatAlt2 size={15} className="mt-0.5 shrink-0 text-primary-600 dark:text-primary-300" /> Need help? WhatsApp +92 341 6275384.</p>
            </div>
          </div>
        </motion.aside>
      </div>
    </div>
  )
}
