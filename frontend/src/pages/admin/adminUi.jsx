import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { HiX, HiOutlineSparkles, HiOutlineEmojiSad } from 'react-icons/hi'
import api from '../../utils/api'

/* ------------------------------------------------------------------ */
/*  Shared admin helpers                                                */
/* ------------------------------------------------------------------ */

export const SOFT_CARD =
  'rounded-2xl border border-line bg-surface shadow-soft'

export const PAGE_SIZE_NOTE = 'All amounts are in Pakistani Rupees (PKR).'

/** Follow DRF pagination (`next`) and return a flat array. */
export async function fetchAllPages(path, params = {}) {
  const results = []
  let page = 1
  while (page <= 50) {
    const { data } = await api.get(path, { params: { ...params, page } })
    if (Array.isArray(data)) return data
    results.push(...(data?.results || []))
    if (!data?.next || !(data?.results || []).length) break
    page += 1
  }
  return results
}

/** Turn a DRF / axios error into a readable sentence. */
export function getApiError(error, fallback = 'Something went wrong. Please try again.') {
  const data = error?.response?.data
  if (!data) return error?.message || fallback
  if (typeof data === 'string') return data
  if (data.detail) return String(data.detail)
  if (data.error) return String(data.error)
  if (Array.isArray(data)) return data.map(String).join(' ')
  if (typeof data === 'object') {
    const first = Object.entries(data)[0]
    if (first) {
      const [field, value] = first
      const msg = Array.isArray(value) ? value.join(' ') : String(value)
      return field === 'non_field_errors' ? msg : `${field.replace(/_/g, ' ')}: ${msg}`
    }
  }
  return fallback
}

export function formatMoney(value) {
  const n = Number(value || 0)
  return `PKR ${n.toLocaleString('en-PK', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`
}

export function formatDate(value) {
  if (!value) return '—'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function formatDateTime(value) {
  if (!value) return '—'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleDateString('en-PK', {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  })
}

/* ------------------------------------------------------------------ */
/*  Badges / status tones                                              */
/* ------------------------------------------------------------------ */

const TONES = {
  neutral: 'border-line bg-surface-2 text-ink-soft',
  gold: 'border-luxury-gold/40 bg-luxury-gold/15 text-luxury-gold-deep dark:text-luxury-gold-soft',
  burgundy: 'border-primary-200 bg-primary-50 text-primary-700 dark:border-primary-800/60 dark:bg-primary-950/45 dark:text-primary-300',
  sage: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-700/30 dark:bg-emerald-500/10 dark:text-emerald-300',
  emerald: 'border-emerald-600 bg-emerald-600 text-white',
  info: 'border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-600/35 dark:bg-slate-500/10 dark:text-slate-300',
  rose: 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-700/30 dark:bg-rose-500/10 dark:text-rose-300',
}

export function Badge({ tone = 'neutral', children, dot = false, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.1em] ${TONES[tone] || TONES.neutral} ${className}`}>
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" aria-hidden="true" />}
      {children}
    </span>
  )
}

export function orderStatusTone(status) {
  return {
    pending: 'gold',
    confirmed: 'burgundy',
    shipped: 'info',
    delivered: 'sage',
    cancelled: 'rose',
  }[status] || 'neutral'
}

export function paymentStatusTone(status) {
  return {
    pending: 'gold',
    received: 'gold',
    verified: 'sage',
    failed: 'rose',
  }[status] || 'neutral'
}

export function paymentLabel(method) {
  return {
    cod: 'Cash on Delivery',
    advance_easypaisa: 'EasyPaisa / JazzCash',
    advance_bank: 'Bank Transfer',
  }[method] || (method || '—').replace(/_/g, ' ')
}

/* ------------------------------------------------------------------ */
/*  Layout primitives                                                  */
/* ------------------------------------------------------------------ */

export function PageHeader({ eyebrow, title, subtitle, actions, children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between"
    >
      <div className="min-w-0">
        {eyebrow && (
          <span className="mb-2 inline-flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.26em] text-primary-600 dark:text-primary-400">
            <HiOutlineSparkles size={13} className="text-luxury-gold" />
            {eyebrow}
          </span>
        )}
        <h1 className="font-serif text-[2.15rem] font-semibold leading-[1.02] tracking-[-0.01em] text-ink sm:text-[2.6rem]">
          {title}
        </h1>
        {subtitle && <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft">{subtitle}</p>}
        {children}
      </div>
      {actions && <div className="flex flex-shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </motion.div>
  )
}

export function LoadingState({ label = 'Loading…' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-20 text-ink-faint">
      <span className="h-9 w-9 animate-spin rounded-full border-2 border-line border-t-primary-600" aria-hidden="true" />
      <p className="text-xs font-semibold uppercase tracking-[0.18em]">{label}</p>
    </div>
  )
}

export function EmptyState({ icon: Icon = HiOutlineEmojiSad, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-2xl border border-line bg-surface-2 text-ink-faint">
        <Icon size={24} />
      </span>
      <h3 className="mt-4 font-serif text-2xl font-semibold text-ink">{title}</h3>
      {description && <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-ink-soft">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function ErrorNote({ message, onRetry }) {
  if (!message) return null
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-700/30 dark:bg-rose-500/10 dark:text-rose-300">
      <span>{message}</span>
      {onRetry && (
        <button type="button" onClick={onRetry} className="text-xs font-bold uppercase tracking-[0.14em] underline underline-offset-4 hover:no-underline">
          Try again
        </button>
      )}
    </div>
  )
}

export function AdminModal({
  open,
  onClose,
  title,
  eyebrow,
  subtitle,
  children,
  footer,
  maxWidth = 'max-w-2xl',
}) {
  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => { if (e.key === 'Escape') onClose?.() }
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[90] overflow-y-auto bg-[#1A1A2E]/65 p-4 backdrop-blur-sm sm:p-6"
          onMouseDown={(e) => { if (e.target === e.currentTarget) onClose?.() }}
        >
          <div className="flex min-h-full items-center justify-center py-2">
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              role="dialog"
              aria-modal="true"
              aria-label={typeof title === 'string' ? title : undefined}
              className={`relative flex max-h-[calc(100vh-2rem)] w-full flex-col overflow-hidden rounded-[1.75rem] border border-line bg-surface shadow-card ${maxWidth}`}
            >
              <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-5 sm:px-6">
                <div className="min-w-0">
                  {eyebrow && (
                    <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.24em] text-primary-600 dark:text-primary-400">{eyebrow}</p>
                  )}
                  <h2 className="truncate font-serif text-2xl font-semibold text-ink">{title}</h2>
                  {subtitle && <p className="mt-1 text-xs leading-relaxed text-ink-soft">{subtitle}</p>}
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close dialog"
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line text-ink-soft transition-colors hover:border-primary-200 hover:bg-primary-50 hover:text-primary-600 dark:hover:bg-primary-950/40 dark:hover:text-primary-300"
                >
                  <HiX size={18} />
                </button>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
              {footer && (
                <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line bg-surface-2/60 px-5 py-4 sm:px-6">
                  {footer}
                </div>
              )}
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}

/* ------------------------------------------------------------------ */
/*  Buttons                                                            */
/* ------------------------------------------------------------------ */

export const BTN_PRIMARY =
  'inline-flex items-center justify-center gap-2 rounded-full bg-primary-600 px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-white shadow-glow transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0'

export const BTN_SECONDARY =
  'inline-flex items-center justify-center gap-2 rounded-full border border-line bg-surface px-4 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-ink-soft transition-all duration-300 hover:border-primary-200 hover:bg-primary-50 hover:text-primary-600 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-primary-950/40 dark:hover:text-primary-300'

export const BTN_GHOST =
  'inline-flex items-center justify-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold text-ink-soft transition-colors hover:bg-surface-2 hover:text-ink'

export const ICON_BTN =
  'grid h-9 w-9 place-items-center rounded-full border border-line bg-surface text-ink-soft transition-all duration-200 hover:border-primary-200 hover:bg-primary-50 hover:text-primary-600 dark:hover:bg-primary-950/40 dark:hover:text-primary-300'

export const FIELD_LABEL = 'label'
export const FIELD_INPUT = 'input'

export function BackToOrdersLink() {
  return (
    <Link to="/admin/orders" className={BTN_GHOST}>
      Back to orders
    </Link>
  )
}
