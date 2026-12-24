import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { HiOutlineSearch, HiOutlineX, HiOutlineArrowRight, HiOutlineFire } from 'react-icons/hi'
import api from '../../utils/api'

const popular = ['Bangles', 'Heels', 'Hijab', 'Lip Gloss', 'Perfume', 'Makeup']

function formatPrice(p) {
  return Number(p.discount_price || p.price).toLocaleString('en-PK')
}

export default function SearchOverlay({ open, onClose }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const inputRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (!open) return
    setQuery('')
    setResults([])
    const t = setTimeout(() => inputRef.current?.focus(), 80)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    return () => {
      clearTimeout(t)
      document.body.style.overflow = prevOverflow
      document.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  useEffect(() => {
    if (!open) return
    const q = query.trim()
    if (q.length < 2) { setResults([]); setLoading(false); return }
    setLoading(true)
    let cancelled = false
    const t = setTimeout(async () => {
      try {
        const { data } = await api.get('/products/', { params: { search: q } })
        if (!cancelled) setResults((data.results || data).slice(0, 6))
      } catch {
        if (!cancelled) setResults([])
      } finally {
        if (!cancelled) setLoading(false)
      }
    }, 280)
    return () => { cancelled = true; clearTimeout(t) }
  }, [query, open])

  const submit = (e) => {
    e?.preventDefault()
    const q = query.trim()
    navigate(q ? `/shop?search=${encodeURIComponent(q)}` : '/shop')
    onClose()
  }

  const go = (path) => { navigate(path); onClose() }

  const hint = useMemo(() => (query.trim().length >= 2 ? results.length : null), [query, results.length])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[80] bg-ink/50 backdrop-blur-sm px-4 pt-20 sm:pt-28"
          onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}
          role="dialog"
          aria-modal="true"
          aria-label="Search products"
        >
          <motion.div
            initial={{ opacity: 0, y: -18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -14, scale: 0.98 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="mx-auto w-full max-w-2xl overflow-hidden rounded-3xl border border-line bg-surface shadow-card"
          >
            <form onSubmit={submit} className="flex items-center gap-3 px-5 py-4 border-b border-line">
              <HiOutlineSearch size={22} className="text-primary-600 shrink-0" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search for heels, bangles, hijabs, makeup…"
                className="flex-1 bg-transparent text-base text-ink placeholder:text-ink-faint outline-none"
                aria-label="Search products"
              />
              {query && (
                <button type="button" onClick={() => { setQuery(''); inputRef.current?.focus() }} className="btn-icon !h-8 !w-8" aria-label="Clear search">
                  <HiOutlineX size={16} />
                </button>
              )}
              <button type="button" onClick={onClose} className="hidden sm:inline-flex items-center rounded-lg border border-line px-2 py-1 text-[11px] font-semibold text-ink-faint">
                ESC
              </button>
            </form>

            <div className="max-h-[65vh] overflow-y-auto p-4 sm:p-5">
              {query.trim().length < 2 ? (
                <div>
                  <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-ink-faint mb-3">
                    <HiOutlineFire size={14} className="text-primary-500" /> Popular searches
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {popular.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => setQuery(term)}
                        className="chip hover:border-primary-400 hover:text-primary-600 transition-colors"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                  <div className="mt-6 grid gap-2 sm:grid-cols-2">
                    <button type="button" onClick={() => go('/shop?is_featured=true')} className="flex items-center justify-between rounded-2xl bg-surface-2 px-4 py-3 text-sm font-medium text-ink hover:bg-primary-50 dark:hover:bg-primary-950/40 transition-colors">
                      ✨ Featured pieces <HiOutlineArrowRight />
                    </button>
                    <button type="button" onClick={() => go('/shop?ordering=-created_at')} className="flex items-center justify-between rounded-2xl bg-surface-2 px-4 py-3 text-sm font-medium text-ink hover:bg-primary-50 dark:hover:bg-primary-950/40 transition-colors">
                      🆕 Newest arrivals <HiOutlineArrowRight />
                    </button>
                  </div>
                </div>
              ) : loading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="skeleton h-14 w-14 rounded-xl" />
                      <div className="flex-1 space-y-2">
                        <div className="skeleton h-3.5 w-2/3" />
                        <div className="skeleton h-3 w-1/4" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : results.length > 0 ? (
                <div>
                  <div className="space-y-1.5">
                    {results.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => go(`/shop/${p.slug}`)}
                        className="flex w-full items-center gap-4 rounded-2xl p-2.5 text-left transition-colors hover:bg-surface-2"
                      >
                        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-surface-2">
                          {p.primary_image && <img src={p.primary_image} alt={p.name} className="h-full w-full object-cover" />}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-ink">{p.name}</p>
                          <p className="text-xs text-ink-faint mt-0.5">{p.category_name}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-sm font-bold text-primary-600">PKR {formatPrice(p)}</p>
                          {p.has_discount && <p className="text-[11px] text-ink-faint line-through">PKR {Number(p.price).toLocaleString('en-PK')}</p>}
                        </div>
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={submit}
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-primary-50 py-3 text-sm font-semibold text-primary-700 hover:bg-primary-100 transition-colors dark:bg-primary-950/50 dark:text-primary-300"
                  >
                    View all results for “{query.trim()}” <HiOutlineArrowRight />
                  </button>
                </div>
              ) : (
                <div className="py-10 text-center">
                  <p className="font-serif text-xl text-ink">No matches for “{query.trim()}”</p>
                  <p className="mt-2 text-sm text-ink-soft">Try a different keyword or browse the full collection.</p>
                  <button type="button" onClick={() => go('/shop')} className="btn-soft mt-5">Browse all products</button>
                </div>
              )}
              {hint === 0 && !loading && results.length === 0 && null}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
