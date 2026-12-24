import { useCallback, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import {
  HiStar, HiCheck, HiX, HiTrash, HiOutlineRefresh, HiOutlineStar,
  HiOutlineExternalLink, HiOutlineExclamation,
} from 'react-icons/hi'
import api from '../../utils/api'
import {
  SOFT_CARD, BTN_PRIMARY, BTN_SECONDARY, PageHeader, LoadingState, ErrorNote,
  EmptyState, Badge, AdminModal, getApiError, fetchAllPages, formatDate,
} from './adminUi'

export default function AdminReviews() {
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const fetchReviews = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await fetchAllPages('/dashboard/reviews/')
      setReviews(data)
    } catch (err) {
      setError(getApiError(err, 'Could not load reviews.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchReviews() }, [fetchReviews])

  const toggleApprove = async (review) => {
    setBusyId(review.id)
    try {
      const { data } = await api.patch(`/dashboard/reviews/${review.id}/`, {
        is_approved: !review.is_approved,
      })
      setReviews((prev) => prev.map((r) => (r.id === review.id ? { ...r, ...data } : r)))
      toast.success(data.is_approved ? 'Review approved' : 'Review unapproved')
    } catch (err) {
      toast.error(getApiError(err, 'Failed to update review'))
    } finally {
      setBusyId(null)
    }
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await api.delete(`/dashboard/reviews/${deleteTarget.id}/`)
      setReviews((prev) => prev.filter((r) => r.id !== deleteTarget.id))
      toast.success('Review deleted')
      setDeleteTarget(null)
    } catch (err) {
      toast.error(getApiError(err, 'Failed to delete review'))
    } finally {
      setDeleting(false)
    }
  }

  const approvedCount = reviews.filter((r) => r.is_approved).length

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <PageHeader
        eyebrow="Moderation"
        title="Reviews"
        subtitle="Curate customer feedback — approve kind words for the storefront and remove anything that doesn’t belong."
        actions={
          <>
            <Badge tone="sage" dot>{approvedCount} approved</Badge>
            <Badge tone={reviews.length - approvedCount > 0 ? 'gold' : 'neutral'} dot>
              {reviews.length - approvedCount} pending
            </Badge>
            <button type="button" onClick={fetchReviews} disabled={loading} className={BTN_SECONDARY} aria-label="Refresh reviews">
              <HiOutlineRefresh size={15} className={loading ? 'animate-spin' : ''} /> Refresh
            </button>
          </>
        }
      />

      {error && <ErrorNote message={error} onRetry={fetchReviews} />}

      {loading ? (
        <div className={SOFT_CARD}><LoadingState label="Fetching reviews" /></div>
      ) : reviews.length === 0 ? (
        <div className={SOFT_CARD}>
          <EmptyState
            icon={HiOutlineStar}
            title="No reviews yet"
            description="Customer reviews will appear here for moderation once they are submitted."
          />
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review, i) => (
            <motion.article
              key={review.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.03, 0.3) }}
              className={`${SOFT_CARD} overflow-hidden p-5 transition-shadow duration-300 hover:shadow-card sm:p-6`}
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-2">
                    <span className="flex items-center gap-0.5" aria-label={`${review.rating || 0} out of 5 stars`}>
                      {Array.from({ length: 5 }).map((_, j) => (
                        <HiStar key={j} size={16} className={j < (review.rating || 0) ? 'text-luxury-gold' : 'text-line'} />
                      ))}
                    </span>
                    <span className="font-semibold text-ink">{review.customer_name}</span>
                    <Badge tone={review.is_approved ? 'sage' : 'gold'} dot>
                      {review.is_approved ? 'Approved' : 'Pending'}
                    </Badge>
                  </div>

                  <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-faint">
                    {review.product_name || 'General review'}
                    {review.created_at ? <span className="font-normal normal-case tracking-normal"> · {formatDate(review.created_at)}</span> : null}
                  </p>

                  {review.comment && (
                    <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink-soft">{review.comment}</p>
                  )}

                  {review.image && (
                    <a
                      href={review.image}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group mt-3 inline-flex items-center gap-2 overflow-hidden rounded-xl border border-line bg-surface-2"
                      title="Open review photo"
                    >
                      <img src={review.image} alt={`Photo from ${review.customer_name}`} className="h-20 w-20 object-cover transition-opacity group-hover:opacity-90" />
                      <span className="flex items-center gap-1.5 pr-3 text-[11px] font-semibold text-ink-soft">
                        View photo <HiOutlineExternalLink size={12} />
                      </span>
                    </a>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-2 sm:flex-col sm:items-stretch">
                  <button
                    type="button"
                    onClick={() => toggleApprove(review)}
                    disabled={busyId === review.id}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-full border px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.12em] transition-all disabled:opacity-50 ${
                      review.is_approved
                        ? 'border-luxury-gold/40 bg-luxury-gold/10 text-luxury-gold-deep hover:bg-luxury-gold/20 dark:text-luxury-gold-soft'
                        : 'border-primary-200 bg-primary-50 text-primary-700 hover:bg-primary-100 dark:border-primary-800/60 dark:bg-primary-950/40 dark:text-primary-300'
                    }`}
                    title={review.is_approved ? 'Unapprove review' : 'Approve review'}
                    aria-label={review.is_approved ? `Unapprove review by ${review.customer_name}` : `Approve review by ${review.customer_name}`}
                  >
                    {review.is_approved ? <HiX size={14} /> : <HiCheck size={14} />}
                    {busyId === review.id ? 'Saving…' : review.is_approved ? 'Unapprove' : 'Approve'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(review)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.12em] text-rose-600 transition-all hover:bg-rose-100 dark:border-rose-700/40 dark:bg-rose-500/10 dark:text-rose-300"
                    title="Delete review"
                    aria-label={`Delete review by ${review.customer_name}`}
                  >
                    <HiTrash size={14} /> Delete
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      )}

      <AdminModal
        open={!!deleteTarget}
        onClose={() => { if (!deleting) setDeleteTarget(null) }}
        eyebrow="Moderation"
        title="Delete this review?"
        maxWidth="max-w-md"
        footer={
          <>
            <button type="button" onClick={() => setDeleteTarget(null)} disabled={deleting} className={BTN_SECONDARY}>Cancel</button>
            <button
              type="button"
              onClick={confirmDelete}
              disabled={deleting}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-rose-600 px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-white transition-all hover:bg-rose-700 disabled:opacity-50"
            >
              <HiTrash size={14} /> {deleting ? 'Deleting…' : 'Delete Review'}
            </button>
          </>
        }
      >
        {deleteTarget && (
          <div className="flex items-start gap-3.5">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300">
              <HiOutlineExclamation size={21} />
            </span>
            <p className="text-sm leading-relaxed text-ink-soft">
              The review by <span className="font-semibold text-ink">{deleteTarget.customer_name}</span>
              {deleteTarget.product_name ? <> on <span className="font-semibold text-ink">{deleteTarget.product_name}</span></> : null} will be permanently removed. This cannot be undone.
            </p>
          </div>
        )}
      </AdminModal>
    </motion.div>
  )
}
