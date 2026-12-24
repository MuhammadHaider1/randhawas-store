import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { motion } from 'framer-motion'
import {
  HiCheck, HiOutlineArrowRight, HiOutlineInformationCircle, HiOutlineTruck,
  HiOutlineClipboardCopy, HiOutlineChatAlt2, HiOutlineSparkles, HiOutlineClock,
} from 'react-icons/hi'
import toast from 'react-hot-toast'
import { clearCart } from '../store/cartSlice'
import api from '../utils/api'
import { trackPurchase } from '../utils/tiktok'
import Seo from '../components/seo/Seo'

const fmt = (n) => Number(n || 0).toLocaleString('en-PK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export default function OrderSuccess() {
  const { orderId } = useParams()
  const dispatch = useDispatch()
  const [order, setOrder] = useState(null)
  const [accounts, setAccounts] = useState(null)

  useEffect(() => {
    dispatch(clearCart())
    if (orderId) {
      api.get(`/orders/track/${orderId}/`).then(({ data }) => {
        setOrder(data)
        trackPurchase(data)
      }).catch(() => {})
      api.get('/orders/payment-accounts/').then(({ data }) => setAccounts(data)).catch(() => {})
    }
  }, [dispatch, orderId])

  const advance = Number(order?.advance_amount || 0)
  const total = Number(order?.total || 0)
  const remaining = order ? Math.max(total - advance, 0) : 0

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(orderId || '')
      toast.success('Order ID copied!')
    } catch {
      toast.error('Could not copy — please select and copy manually')
    }
  }

  return (
    <div className="relative overflow-hidden px-4 py-14 sm:py-20">
      <Seo title="Order Confirmed – HR’s Hub" robots="noindex, nofollow" />
      <div className="pointer-events-none absolute left-1/2 top-0 h-80 w-[42rem] -translate-x-1/2 rounded-full bg-primary-200/35 blur-3xl dark:bg-primary-900/20" aria-hidden="true" />
      <div className="relative mx-auto max-w-2xl">
        <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 220, damping: 16, delay: 0.15 }}
            className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-emerald-100 text-emerald-600 shadow-soft ring-8 ring-emerald-50 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/10"
          >
            <HiCheck size={48} />
          </motion.div>
          <span className="section-eyebrow mt-7"><HiOutlineSparkles size={14} /> Order confirmed</span>
          <h1 className="mt-3 font-serif text-4xl font-semibold text-ink sm:text-5xl">Thank You!</h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft sm:text-base">
            Your order has been placed successfully. We’re preparing everything with love.
          </p>

          <div className="mt-6 inline-flex items-center gap-3 rounded-full border border-primary-200 bg-primary-50 px-5 py-2.5 dark:border-primary-900 dark:bg-primary-950/50">
            <span className="text-xs font-semibold uppercase tracking-wider text-primary-700 dark:text-primary-300">Order ID</span>
            <span className="font-mono text-sm font-bold text-primary-700 dark:text-primary-200">{orderId}</span>
            <button type="button" onClick={copyId} className="rounded-full p-1 text-primary-600 transition-colors hover:bg-primary-100 dark:text-primary-300 dark:hover:bg-primary-900/50" aria-label="Copy order ID">
              <HiOutlineClipboardCopy size={17} />
            </button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.25 }}
          className="mt-8 rounded-[2rem] border border-amber-200 bg-amber-50/90 p-6 text-left shadow-soft dark:border-amber-500/30 dark:bg-amber-500/10 sm:p-7"
        >
          <div className="flex items-center gap-2.5 text-amber-800 dark:text-amber-300">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-amber-100 dark:bg-amber-500/15">
              <HiOutlineInformationCircle size={22} />
            </span>
            <div>
              <p className="font-serif text-lg font-semibold">Advance Payment Required</p>
              <p className="text-xs font-medium text-amber-700/80 dark:text-amber-300/80">Only 50% now — the rest on delivery</p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-amber-200/70 bg-white/70 p-4 dark:border-amber-500/20 dark:bg-amber-950/20">
              <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700/80 dark:text-amber-300/75">Send now (50%)</p>
              <p className="mt-1 font-serif text-2xl font-bold text-amber-900 dark:text-amber-200">PKR {fmt(advance)}</p>
            </div>
            <div className="rounded-2xl border border-amber-200/70 bg-white/70 p-4 dark:border-amber-500/20 dark:bg-amber-950/20">
              <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700/80 dark:text-amber-300/75">On delivery</p>
              <p className="mt-1 font-serif text-2xl font-bold text-amber-900 dark:text-amber-200">PKR {fmt(remaining)}</p>
            </div>
          </div>

          {order?.payment_method === 'advance_easypaisa' && (
            <div className="mt-4 space-y-1.5 rounded-2xl bg-white/75 p-4 text-sm text-amber-900 dark:bg-amber-950/25 dark:text-amber-100">
              <p><span className="font-semibold">JazzCash:</span> {accounts?.easypaisa?.number || '03257163224'}</p>
              <p><span className="font-semibold">EasyPaisa:</span> {accounts?.easypaisa?.number || '03257163224'}</p>
              <p><span className="font-semibold">NayaPay:</span> {accounts?.easypaisa?.number || '03257163224'}</p>
              <p><span className="font-semibold">Account Holder:</span> {accounts?.easypaisa?.holder || 'Muhammed Haider'}</p>
            </div>
          )}
          {order?.payment_method === 'advance_bank' && (
            <div className="mt-4 space-y-1.5 rounded-2xl bg-white/75 p-4 text-sm text-amber-900 dark:bg-amber-950/25 dark:text-amber-100">
              <p><span className="font-semibold">Bank:</span> {accounts?.bank?.bank_name}</p>
              <p><span className="font-semibold">Account Title:</span> {accounts?.bank?.account_title}</p>
              <p><span className="font-semibold">Account #:</span> {accounts?.bank?.account_number}</p>
              {accounts?.bank?.iban && <p><span className="font-semibold">IBAN:</span> {accounts?.bank?.iban}</p>}
            </div>
          )}

          <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-amber-700 dark:text-amber-300/85">
            <HiOutlineClock size={15} className="mt-0.5 shrink-0" />
            We will verify your payment within 24 hours. Your order ships only after payment is confirmed.
          </p>
          <p className="mt-2 rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium leading-relaxed text-red-600 dark:bg-red-500/10 dark:text-red-300">
            ⚠ Server payment verification may be delayed. In case of delay, please use Bank Transfer or contact us on WhatsApp.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.35 }}
          className="mt-8 flex flex-wrap justify-center gap-3"
        >
          <Link to="/shop" className="btn-primary group !px-8 !py-3.5">
            Continue Shopping <HiOutlineArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
          </Link>
          <Link to={`/order-tracking?orderId=${encodeURIComponent(orderId || '')}`} className="btn-outline !px-7 !py-3.5">
            <HiOutlineTruck size={18} /> Track Order
          </Link>
          <a
            href={`https://wa.me/923416275384?text=${encodeURIComponent(`Hi! I just placed order ${orderId}.`)}`}
            target="_blank"
            rel="noreferrer"
            className="btn-soft !px-7 !py-3.5"
          >
            <HiOutlineChatAlt2 size={18} /> WhatsApp Us
          </a>
        </motion.div>
      </div>
    </div>
  )
}
