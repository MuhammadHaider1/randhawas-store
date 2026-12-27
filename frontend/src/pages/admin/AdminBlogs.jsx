import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import {
  HiPlus, HiPencil, HiTrash, HiOutlineRefresh, HiOutlineBookOpen,
  HiOutlineSearch, HiOutlinePhotograph, HiOutlineExclamation,
  HiOutlineExternalLink, HiOutlineSparkles,
} from 'react-icons/hi'
import api from '../../utils/api'
import {
  SOFT_CARD, BTN_PRIMARY, BTN_SECONDARY, PageHeader, LoadingState, ErrorNote,
  EmptyState, Badge, AdminModal, getApiError, fetchAllPages, formatDate,
  ICON_BTN, FIELD_INPUT, FIELD_LABEL,
} from './adminUi'

const EMPTY_FORM = {
  title: '',
  slug: '',
  category: '',
  excerpt: '',
  content: '',
  read_time: '',
  is_featured: false,
  is_published: true,
}

const CATEGORY_SUGGESTIONS = ['Heels', 'Bangles', 'Handbags', 'Suits', 'Jewelry', 'Makeup', 'Style']

const STATUS_FILTERS = [
  { value: 'all', label: 'All articles' },
  { value: 'published', label: 'Published' },
  { value: 'draft', label: 'Drafts' },
  { value: 'featured', label: 'Featured' },
]

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

function FieldError({ message }) {
  if (!message) return null
  return <p className="mt-1 text-[10px] font-medium text-rose-600 dark:text-rose-300">{message}</p>
}

export default function AdminBlogs() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [busyId, setBusyId] = useState(null)

  const [editorOpen, setEditorOpen] = useState(false)
  const [editPost, setEditPost] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [editorError, setEditorError] = useState('')
  const [saving, setSaving] = useState(false)
  const [coverFile, setCoverFile] = useState(null)
  const [coverPreview, setCoverPreview] = useState('')
  const [removeCover, setRemoveCover] = useState(false)
  const [fileInputKey, setFileInputKey] = useState(0)
  const coverObjectUrl = useRef(null)

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const fetchPosts = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await fetchAllPages('/dashboard/blog/')
      setPosts(data)
    } catch (err) {
      setError(getApiError(err, 'Could not load blog articles.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchPosts() }, [fetchPosts])

  useEffect(() => () => {
    if (coverObjectUrl.current) URL.revokeObjectURL(coverObjectUrl.current)
  }, [])

  const categories = useMemo(() => {
    const set = new Set([...CATEGORY_SUGGESTIONS, ...posts.map((post) => post.category).filter(Boolean)])
    return [...set]
  }, [posts])

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase()
    return posts.filter((post) => {
      if (statusFilter === 'published' && !post.is_published) return false
      if (statusFilter === 'draft' && post.is_published) return false
      if (statusFilter === 'featured' && !post.is_featured) return false
      if (!q) return true
      return [post.title, post.slug, post.category, post.excerpt, post.content]
        .some((value) => String(value || '').toLowerCase().includes(q))
    })
  }, [posts, query, statusFilter])

  const publishedCount = posts.filter((post) => post.is_published).length
  const draftCount = posts.filter((post) => !post.is_published).length

  const resetCover = () => {
    if (coverObjectUrl.current) {
      URL.revokeObjectURL(coverObjectUrl.current)
      coverObjectUrl.current = null
    }
    setCoverFile(null)
    setFileInputKey((key) => key + 1)
  }

  const openCreate = () => {
    resetCover()
    setEditPost(null)
    setForm(EMPTY_FORM)
    setEditorError('')
    setCoverPreview('')
    setRemoveCover(false)
    setEditorOpen(true)
  }

  const openEdit = (post) => {
    resetCover()
    setEditPost(post)
    setForm({
      title: post.title || '',
      slug: post.slug || '',
      category: post.category || '',
      excerpt: post.excerpt || '',
      content: post.content || '',
      read_time: post.read_time || '',
      is_featured: !!post.is_featured,
      is_published: !!post.is_published,
    })
    setEditorError('')
    setCoverPreview(post.cover_image || '')
    setRemoveCover(false)
    setEditorOpen(true)
  }

  const closeEditor = () => {
    if (saving) return
    resetCover()
    setEditorOpen(false)
  }

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (editorError) setEditorError('')
  }

  const handleCoverChange = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (coverObjectUrl.current) URL.revokeObjectURL(coverObjectUrl.current)
    coverObjectUrl.current = URL.createObjectURL(file)
    setCoverFile(file)
    setCoverPreview(coverObjectUrl.current)
    setRemoveCover(false)
  }

  const handleRemoveCover = () => {
    resetCover()
    setCoverPreview('')
    setRemoveCover(true)
  }

  const handleSave = async (event) => {
    event?.preventDefault()
    if (!form.title.trim()) {
      setEditorError('Title is required.')
      return
    }
    if (!form.category.trim()) {
      setEditorError('Category is required.')
      return
    }
    if (!form.content.trim()) {
      setEditorError('Article content is required.')
      return
    }

    setSaving(true)
    setEditorError('')
    const payload = new FormData()
    payload.append('title', form.title.trim())
    payload.append('slug', form.slug.trim())
    payload.append('category', form.category.trim())
    payload.append('excerpt', form.excerpt.trim())
    payload.append('content', form.content.trim())
    payload.append('read_time', form.read_time.trim())
    payload.append('is_featured', form.is_featured ? 'true' : 'false')
    payload.append('is_published', form.is_published ? 'true' : 'false')
    if (coverFile) payload.append('cover_image', coverFile)
    if (removeCover && !coverFile) payload.append('remove_cover_image', 'true')

    try {
      const { data } = editPost
        ? await api.patch(`/dashboard/blog/${editPost.id}/`, payload)
        : await api.post('/dashboard/blog/', payload)
      setPosts((prev) => (
        editPost
          ? prev.map((post) => (post.id === data.id ? { ...post, ...data } : post))
          : [data, ...prev]
      ))
      toast.success(editPost ? 'Article updated' : 'Article created')
      resetCover()
      setEditorOpen(false)
    } catch (err) {
      const message = getApiError(err, 'Could not save the article.')
      setEditorError(message)
      toast.error(message)
    } finally {
      setSaving(false)
    }
  }

  const togglePublish = async (post) => {
    setBusyId(post.id)
    try {
      const { data } = await api.patch(`/dashboard/blog/${post.id}/`, {
        is_published: !post.is_published,
      })
      setPosts((prev) => prev.map((item) => (item.id === post.id ? { ...item, ...data } : item)))
      toast.success(data.is_published ? 'Article published' : 'Article moved to drafts')
    } catch (err) {
      toast.error(getApiError(err, 'Could not update publish status.'))
    } finally {
      setBusyId(null)
    }
  }

  const toggleFeatured = async (post) => {
    setBusyId(post.id)
    try {
      const { data } = await api.patch(`/dashboard/blog/${post.id}/`, {
        is_featured: !post.is_featured,
      })
      setPosts((prev) => prev.map((item) => (item.id === post.id ? { ...item, ...data } : item)))
      toast.success(data.is_featured ? 'Marked as featured' : 'Removed from featured')
    } catch (err) {
      toast.error(getApiError(err, 'Could not update featured status.'))
    } finally {
      setBusyId(null)
    }
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await api.delete(`/dashboard/blog/${deleteTarget.id}/`)
      setPosts((prev) => prev.filter((post) => post.id !== deleteTarget.id))
      toast.success('Article deleted')
      setDeleteTarget(null)
    } catch (err) {
      toast.error(getApiError(err, 'Could not delete the article.'))
    } finally {
      setDeleting(false)
    }
  }

  const previewImage = coverPreview || null

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <PageHeader
        eyebrow="Journal Studio"
        title="Blog"
        subtitle="Write, edit and publish style stories for the Journal — they appear on the storefront immediately when published."
        actions={
          <>
            <Badge tone="sage" dot>{publishedCount} published</Badge>
            <Badge tone={draftCount > 0 ? 'gold' : 'neutral'} dot>{draftCount} drafts</Badge>
            <button type="button" onClick={fetchPosts} disabled={loading} className={BTN_SECONDARY} aria-label="Refresh articles">
              <HiOutlineRefresh size={15} className={loading ? 'animate-spin' : ''} /> Refresh
            </button>
            <button type="button" onClick={openCreate} className={BTN_PRIMARY}>
              <HiPlus size={16} /> New Article
            </button>
          </>
        }
      />

      {error && <ErrorNote message={error} onRetry={fetchPosts} />}

      <div className={`${SOFT_CARD} mb-5 flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5`}>
        <div className="relative w-full sm:max-w-md">
          <HiOutlineSearch size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search title, slug, category…"
            className={`${FIELD_INPUT} !pl-11`}
            aria-label="Search blog articles"
          />
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter articles by status">
          {STATUS_FILTERS.map((filter) => {
            const active = statusFilter === filter.value
            return (
              <button
                key={filter.value}
                type="button"
                onClick={() => setStatusFilter(filter.value)}
                aria-pressed={active}
                className={`rounded-full border px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.1em] transition-all ${
                  active
                    ? 'border-primary-600 bg-primary-600 text-white shadow-glow'
                    : 'border-line bg-surface text-ink-soft hover:border-primary-200 hover:text-primary-600'
                }`}
              >
                {filter.label}
              </button>
            )
          })}
        </div>
      </div>

      {loading ? (
        <div className={SOFT_CARD}><LoadingState label="Fetching articles" /></div>
      ) : posts.length === 0 ? (
        <div className={SOFT_CARD}>
          <EmptyState
            icon={HiOutlineBookOpen}
            title="No blog articles yet"
            description="Write your first style story and publish it to the Journal."
            action={
              <button type="button" onClick={openCreate} className={BTN_PRIMARY}>
                <HiPlus size={16} /> Write your first article
              </button>
            }
          />
        </div>
      ) : filteredPosts.length === 0 ? (
        <div className={SOFT_CARD}>
          <EmptyState
            icon={HiOutlineBookOpen}
            title="No matching articles"
            description="Try a different search term or filter."
            action={
              <button
                type="button"
                onClick={() => { setQuery(''); setStatusFilter('all') }}
                className={BTN_SECONDARY}
              >
                Clear filters
              </button>
            }
          />
        </div>
      ) : (
        <div className={`${SOFT_CARD} overflow-hidden`}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-sm">
              <thead className="border-b border-line bg-surface-2/60 text-left">
                <tr>
                  {['Article', 'Category', 'Status', 'Featured', 'Published', ''].map((head, index) => (
                    <th
                      key={head || index}
                      className="whitespace-nowrap px-4 py-3 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-faint first:pl-5 last:pr-5 sm:first:pl-6 sm:last:pr-6"
                    >
                      {head}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredPosts.map((post) => (
                  <tr key={post.id} className="align-top transition-colors hover:bg-surface-2/50">
                    <td className="px-4 py-4 pl-5 sm:pl-6">
                      <div className="flex items-center gap-3.5">
                        <div className="h-16 w-24 shrink-0 overflow-hidden rounded-xl border border-line bg-surface-2">
                          {post.cover_image ? (
                            <img src={post.cover_image} alt="" className="h-full w-full object-cover" loading="lazy" />
                          ) : (
                            <div className="grid h-full w-full place-items-center bg-gradient-to-br from-primary-700 via-primary-600 to-[#2A0E14] text-luxury-gold-soft">
                              <HiOutlinePhotograph size={20} />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="line-clamp-2 max-w-sm font-semibold leading-snug text-ink">{post.title}</p>
                          <p className="mt-0.5 truncate text-[11px] text-ink-faint">/{post.slug}</p>
                          {post.excerpt && (
                            <p className="mt-1 line-clamp-1 max-w-sm text-xs text-ink-soft">{post.excerpt}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <Badge tone="burgundy">{post.category || 'Style'}</Badge>
                      {post.read_time && (
                        <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-faint">
                          {post.read_time}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <button
                        type="button"
                        onClick={() => togglePublish(post)}
                        disabled={busyId === post.id}
                        title={post.is_published ? 'Move to drafts' : 'Publish article'}
                        className="disabled:opacity-50"
                      >
                        <Badge tone={post.is_published ? 'sage' : 'gold'} dot>
                          {post.is_published ? 'Published' : 'Draft'}
                        </Badge>
                      </button>
                    </td>
                    <td className="px-4 py-4">
                      <button
                        type="button"
                        onClick={() => toggleFeatured(post)}
                        disabled={busyId === post.id}
                        title={post.is_featured ? 'Remove featured' : 'Mark as featured'}
                        className="disabled:opacity-50"
                      >
                        <Badge tone={post.is_featured ? 'burgundy' : 'neutral'}>
                          {post.is_featured ? 'Featured' : 'Standard'}
                        </Badge>
                      </button>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-xs text-ink-soft">
                      {formatDate(post.published_at)}
                      {post.updated_at && (
                        <p className="mt-0.5 text-[10px] text-ink-faint">Updated {formatDate(post.updated_at)}</p>
                      )}
                    </td>
                    <td className="px-4 py-4 pr-5 text-right sm:pr-6">
                      <div className="flex items-center justify-end gap-2">
                        <a
                          href={`/blog#${post.slug}`}
                          target="_blank"
                          rel="noreferrer"
                          className={ICON_BTN}
                          title="View on storefront"
                          aria-label={`View ${post.title} on storefront`}
                        >
                          <HiOutlineExternalLink size={16} />
                        </a>
                        <button
                          type="button"
                          onClick={() => openEdit(post)}
                          className={ICON_BTN}
                          title="Edit article"
                          aria-label={`Edit ${post.title}`}
                        >
                          <HiPencil size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(post)}
                          className="grid h-9 w-9 place-items-center rounded-full border border-rose-200 bg-rose-50 text-rose-600 transition-all hover:bg-rose-100 dark:border-rose-700/40 dark:bg-rose-500/10 dark:text-rose-300"
                          title="Delete article"
                          aria-label={`Delete ${post.title}`}
                        >
                          <HiTrash size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create / edit modal */}
      <AdminModal
        open={editorOpen}
        onClose={closeEditor}
        eyebrow={editPost ? 'Edit article' : 'New article'}
        title={editPost ? 'Update story' : 'Write a new story'}
        subtitle="Use blank lines between paragraphs. Start a heading line with ## to create a styled section heading."
        maxWidth="max-w-3xl"
        footer={
          <>
            <button type="button" onClick={closeEditor} disabled={saving} className={BTN_SECONDARY}>
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className={BTN_PRIMARY}
            >
              {saving ? 'Saving…' : editPost ? 'Save Changes' : 'Publish Article'}
            </button>
          </>
        }
      >
        <form onSubmit={handleSave} className="space-y-4">
          {editorError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs font-medium text-rose-700 dark:border-rose-700/30 dark:bg-rose-500/10 dark:text-rose-300">
              {editorError}
            </div>
          )}

          <div>
            <label htmlFor="blog-title" className={FIELD_LABEL}>Title</label>
            <input
              id="blog-title"
              type="text"
              value={form.title}
              onChange={(event) => updateField('title', event.target.value)}
              placeholder="e.g. How to Style Festive Heels"
              className={FIELD_INPUT}
              maxLength={200}
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="blog-slug" className={FIELD_LABEL}>Slug</label>
              <input
                id="blog-slug"
                type="text"
                value={form.slug}
                onChange={(event) => updateField('slug', event.target.value)}
                placeholder="auto-generated from title"
                className={FIELD_INPUT}
                maxLength={220}
              />
              <p className="mt-1 text-[10px] text-ink-faint">
                Leave blank to generate automatically.{' '}
                {form.title && (
                  <button
                    type="button"
                    onClick={() => updateField('slug', slugify(form.title))}
                    className="font-semibold text-primary-600 hover:underline dark:text-primary-300"
                  >
                    Use “{slugify(form.title).slice(0, 40)}”
                  </button>
                )}
              </p>
            </div>
            <div>
              <label htmlFor="blog-category" className={FIELD_LABEL}>Category</label>
              <input
                id="blog-category"
                type="text"
                list="blog-category-options"
                value={form.category}
                onChange={(event) => updateField('category', event.target.value)}
                placeholder="e.g. Heels, Bangles, Suits"
                className={FIELD_INPUT}
                maxLength={60}
                required
              />
              <datalist id="blog-category-options">
                {categories.map((category) => <option key={category} value={category} />)}
              </datalist>
              <p className="mt-1 text-[10px] text-ink-faint">Matches a store category to reuse its image.</p>
            </div>
          </div>

          <div>
            <label htmlFor="blog-excerpt" className={FIELD_LABEL}>Excerpt</label>
            <textarea
              id="blog-excerpt"
              rows={2}
              value={form.excerpt}
              onChange={(event) => updateField('excerpt', event.target.value)}
              placeholder="Short summary shown on the Journal cards…"
              className={FIELD_INPUT}
              maxLength={600}
            />
          </div>

          <div>
            <label htmlFor="blog-content" className={FIELD_LABEL}>Content</label>
            <textarea
              id="blog-content"
              rows={11}
              value={form.content}
              onChange={(event) => updateField('content', event.target.value)}
              placeholder={'## Section heading\n\nWrite a paragraph here.\n\nWrite another paragraph here.'}
              className={`${FIELD_INPUT} font-mono text-[12.5px] leading-relaxed`}
              required
            />
            <p className="mt-1 text-[10px] text-ink-faint">
              Separate paragraphs with a blank line. Headings start with <code>## </code>.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="blog-read-time" className={FIELD_LABEL}>Read time</label>
              <input
                id="blog-read-time"
                type="text"
                value={form.read_time}
                onChange={(event) => updateField('read_time', event.target.value)}
                placeholder="Auto (e.g. 4 min read)"
                className={FIELD_INPUT}
                maxLength={30}
              />
            </div>
            <div className="flex flex-col justify-end gap-2 pb-1">
              <label className="flex items-center gap-2.5 text-sm font-medium text-ink">
                <input
                  type="checkbox"
                  checked={form.is_published}
                  onChange={(event) => updateField('is_published', event.target.checked)}
                  className="h-4 w-4 rounded border-line accent-primary-600"
                />
                Published on storefront
              </label>
              <label className="flex items-center gap-2.5 text-sm font-medium text-ink">
                <input
                  type="checkbox"
                  checked={form.is_featured}
                  onChange={(event) => updateField('is_featured', event.target.checked)}
                  className="h-4 w-4 rounded border-line accent-primary-600"
                />
                Feature at top of Journal
              </label>
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-surface-2/60 p-4">
            <p className={FIELD_LABEL}>Cover image</p>
            <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="h-28 w-48 shrink-0 overflow-hidden rounded-xl border border-line bg-surface">
                {previewImage ? (
                  <img src={previewImage} alt="Cover preview" className="h-full w-full object-cover" />
                ) : (
                  <div className="grid h-full w-full place-items-center bg-gradient-to-br from-primary-700 via-primary-600 to-[#2A0E14] text-luxury-gold-soft">
                    <HiOutlinePhotograph size={24} />
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1 space-y-2">
                <input
                  key={fileInputKey}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                  onChange={handleCoverChange}
                  className="block w-full text-xs text-ink-soft file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-primary-600 file:px-4 file:py-2 file:text-[11px] file:font-bold file:uppercase file:tracking-[0.1em] file:text-white hover:file:bg-primary-700"
                />
                <p className="text-[10px] text-ink-faint">
                  JPG, PNG, WebP or GIF up to 8 MB. Leave blank to use the matching category image.
                </p>
                {previewImage && (
                  <button
                    type="button"
                    onClick={handleRemoveCover}
                    className="text-[11px] font-semibold text-rose-600 hover:underline dark:text-rose-300"
                  >
                    Remove cover image
                  </button>
                )}
              </div>
            </div>
          </div>
        </form>
      </AdminModal>

      {/* Delete confirmation */}
      <AdminModal
        open={!!deleteTarget}
        onClose={() => { if (!deleting) setDeleteTarget(null) }}
        eyebrow="Journal Studio"
        title="Delete this article?"
        maxWidth="max-w-md"
        footer={
          <>
            <button type="button" onClick={() => setDeleteTarget(null)} disabled={deleting} className={BTN_SECONDARY}>
              Cancel
            </button>
            <button
              type="button"
              onClick={confirmDelete}
              disabled={deleting}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-rose-600 px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-white transition-all hover:bg-rose-700 disabled:opacity-50"
            >
              <HiTrash size={14} /> {deleting ? 'Deleting…' : 'Delete Article'}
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
              <span className="font-semibold text-ink">“{deleteTarget.title}”</span> will be permanently removed from the Journal. This cannot be undone.
            </p>
          </div>
        )}
      </AdminModal>
    </motion.div>
  )
}
