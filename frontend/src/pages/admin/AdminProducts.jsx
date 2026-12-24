import { useCallback, useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import {
  HiPlus, HiPencil, HiTrash, HiX, HiSearch, HiOutlinePhotograph,
  HiOutlineRefresh, HiOutlineCube, HiOutlineExclamation, HiUpload,
} from 'react-icons/hi'
import api from '../../utils/api'
import {
  SOFT_CARD, BTN_PRIMARY, BTN_SECONDARY, PageHeader, LoadingState, ErrorNote,
  EmptyState, Badge, AdminModal, formatMoney, getApiError, fetchAllPages,
  ICON_BTN,
} from './adminUi'

const GENDER_CHOICES = [
  { value: 'women', label: 'Women' },
  { value: 'men', label: 'Men' },
  { value: 'unisex', label: 'Unisex' },
]

const emptyProduct = {
  name: '', slug: '', category: '', description: '', short_description: '',
  price: '', discount_percent: 0, gender: 'women', heel_type: '', heel_height: '',
  sizes: '[]', colors: '[]', attributes: '{}',
  stock_count: 0, is_in_stock: true, is_featured: false, is_coming_soon: false, is_active: true,
}

function slugify(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-')
}

function cleanSlug(value) {
  return String(value || '').toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '').replace(/-{2,}/g, '-')
}

export default function AdminProducts() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyProduct)
  const [slugTouched, setSlugTouched] = useState(false)
  const [imageFiles, setImageFiles] = useState([])
  const [imagePreviews, setImagePreviews] = useState([])
  const [existingImageCount, setExistingImageCount] = useState(0)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [prodData, catData] = await Promise.all([
        fetchAllPages('/dashboard/products/'),
        fetchAllPages('/products/categories/'),
      ])
      setProducts(prodData)
      setCategories(catData)
    } catch (err) {
      setError(getApiError(err, 'Could not load the catalogue.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  const flatCats = useMemo(() => categories.flatMap((parent) => [
    { ...parent, _depth: 0, _parentId: null, _parentName: null },
    ...(parent.children || []).map((child) => ({
      ...child,
      _depth: 1,
      _parentId: parent.id,
      _parentName: parent.name,
      attribute_definitions: child.attribute_definitions?.length ? child.attribute_definitions : parent.attribute_definitions,
    })),
  ]), [categories])

  const selectedCatId = form.category ? Number(form.category) : null
  const selectedCat = flatCats.find((cat) => cat.id === selectedCatId)
  const parentCat = selectedCat?._depth === 1
    ? categories.find((cat) => cat.id === selectedCat._parentId)
    : selectedCat
  const attrDefs = selectedCat?._depth === 1
    ? (selectedCat.attribute_definitions || parentCat?.attribute_definitions || [])
    : (selectedCat?.attribute_definitions || [])

  const updateAttr = (key, value) => {
    let attrs = {}
    try { attrs = JSON.parse(form.attributes || '{}') } catch { attrs = {} }
    if (!attrs || typeof attrs !== 'object' || Array.isArray(attrs)) attrs = {}
    attrs[key] = value
    setForm((prev) => ({ ...prev, attributes: JSON.stringify(attrs) }))
  }

  const getAttr = (key) => {
    try {
      const parsed = JSON.parse(form.attributes || '{}')
      return parsed?.[key]
    } catch {
      return undefined
    }
  }

  const openEdit = (product) => {
    setEditing(product)
    setFormError('')
    const attrs = product.attributes && typeof product.attributes === 'object'
      ? JSON.stringify(product.attributes)
      : (product.attributes || '{}')
    setForm({
      name: product.name || '',
      slug: product.slug || '',
      category: product.category != null ? String(product.category) : '',
      description: product.description || '',
      short_description: product.short_description || '',
      price: product.price != null ? String(product.price) : '',
      discount_percent: Number(product.discount_percent) || 0,
      gender: product.gender || 'women',
      heel_type: product.heel_type || '',
      heel_height: product.heel_height || '',
      sizes: Array.isArray(product.sizes) ? JSON.stringify(product.sizes) : (product.sizes || '[]'),
      colors: Array.isArray(product.colors) ? JSON.stringify(product.colors) : (product.colors || '[]'),
      attributes: attrs,
      stock_count: Number(product.stock_count) || 0,
      is_in_stock: product.is_in_stock ?? true,
      is_featured: product.is_featured ?? false,
      is_coming_soon: product.is_coming_soon ?? false,
      is_active: product.is_active ?? true,
    })
    setSlugTouched(true)
    setImageFiles([])
    const existing = (product.images || []).map((img) => img.image).filter(Boolean)
    setImagePreviews(existing)
    setExistingImageCount(existing.length)
    setModalOpen(true)
  }

  const openCreate = () => {
    setEditing(null)
    setForm(emptyProduct)
    setSlugTouched(false)
    setFormError('')
    setImageFiles([])
    setImagePreviews([])
    setExistingImageCount(0)
    setModalOpen(true)
  }

  const handleNameChange = (value) => {
    setForm((prev) => ({
      ...prev,
      name: value,
      slug: (!editing && !slugTouched) ? slugify(value) : prev.slug,
    }))
  }

  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files || [])
    setImageFiles(files)
    const existing = editing ? (editing.images || []).map((img) => img.image).filter(Boolean) : []
    setImagePreviews([...existing, ...files.map((file) => URL.createObjectURL(file))])
    setExistingImageCount(existing.length)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    const name = form.name.trim()
    let slug = cleanSlug(form.slug)
    if (!slug) slug = slugify(name)
    const price = Number(form.price)
    if (!name) { setFormError('Product name is required.'); return }
    if (!form.category) { setFormError('Please choose a category.'); return }
    if (!form.price || Number.isNaN(price) || price <= 0) { setFormError('Enter a valid price greater than 0.'); return }
    if (!slug) { setFormError('Could not create a slug — please enter one manually.'); return }
    const discount = Number(form.discount_percent) || 0
    if (discount < 0 || discount > 100) { setFormError('Discount must be between 0 and 100.'); return }

    setSaving(true)
    try {
      const parseField = (key, fallback) => {
        const value = form[key]
        if (value && typeof value === 'object') return value
        try { return JSON.parse(value || fallback) } catch { return fallback }
      }
      const payload = {
        ...form,
        name,
        slug,
        category: Number(form.category),
        discount_percent: discount,
        stock_count: Number(form.stock_count) || 0,
        sizes: parseField('sizes', '[]'),
        colors: parseField('colors', '[]'),
        attributes: parseField('attributes', '{}'),
      }

      let body = payload
      const headers = {}
      if (imageFiles.length > 0) {
        const fd = new FormData()
        Object.entries(payload).forEach(([key, value]) => {
          if (key === 'sizes' || key === 'colors' || key === 'attributes') {
            fd.append(key, JSON.stringify(value))
          } else {
            fd.append(key, value ?? '')
          }
        })
        imageFiles.forEach((file) => fd.append('images', file))
        body = fd
        headers['Content-Type'] = 'multipart/form-data'
      }

      if (editing) {
        await api.patch(`/dashboard/products/${editing.id}/`, body, { headers })
        toast.success('Product updated')
      } else {
        await api.post('/dashboard/products/', body, { headers })
        toast.success('Product created')
      }
      setModalOpen(false)
      await fetchData()
    } catch (err) {
      const message = getApiError(err, 'Could not save this product.')
      setFormError(message)
      toast.error(message)
    } finally {
      setSaving(false)
    }
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await api.delete(`/dashboard/products/${deleteTarget.id}/`)
      toast.success(`"${deleteTarget.name}" deleted`)
      setDeleteTarget(null)
      await fetchData()
    } catch (err) {
      toast.error(getApiError(err, 'Could not delete this product.'))
    } finally {
      setDeleting(false)
    }
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return products.filter((product) => {
      const matchesSearch = !q || (
        product.name?.toLowerCase().includes(q) ||
        product.slug?.toLowerCase().includes(q) ||
        product.category_name?.toLowerCase().includes(q)
      )
      const matchesCategory = !categoryFilter || String(product.category) === categoryFilter
      return matchesSearch && matchesCategory
    })
  }, [products, search, categoryFilter])

  const hasFilters = search.trim() || categoryFilter
  const toggleOptions = [
    { key: 'is_in_stock', label: 'In Stock', hint: 'Visible as available to buy' },
    { key: 'is_featured', label: 'Featured', hint: 'Show in featured edits' },
    { key: 'is_coming_soon', label: 'Coming Soon', hint: 'Tease before launch' },
    { key: 'is_active', label: 'Active', hint: 'Listed on storefront' },
  ]

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <PageHeader
        eyebrow="Catalogue Studio"
        title="Products"
        subtitle="Curate the collection — descriptions, pricing, imagery and visibility across the boutique."
        actions={
          <>
            <Badge tone="gold" dot>{filtered.length} of {products.length}</Badge>
            <button type="button" onClick={fetchData} disabled={loading} className={BTN_SECONDARY} aria-label="Refresh products">
              <HiOutlineRefresh size={15} className={loading ? 'animate-spin' : ''} /> Refresh
            </button>
            <button type="button" onClick={openCreate} className={BTN_PRIMARY}>
              <HiPlus size={16} /> Add Product
            </button>
          </>
        }
      />

      {error && <ErrorNote message={error} onRetry={fetchData} />}

      {/* Toolbar */}
      <div className={`${SOFT_CARD} mb-5 flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5`}>
        <div className="relative w-full sm:max-w-md">
          <HiSearch size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search pieces, slugs, categories…"
            aria-label="Search products"
            className="input !py-2.5 !pl-10"
          />
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="product-category-filter" className="shrink-0 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-faint">Category</label>
          <select
            id="product-category-filter"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="input !w-auto !min-w-[170px] !py-2.5"
          >
            <option value="">All categories</option>
            {flatCats.map((cat) => (
              <option key={cat.id} value={String(cat.id)}>
                {cat._depth === 1 ? `— ${cat.name}` : cat.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className={SOFT_CARD}><LoadingState label="Opening the catalogue" /></div>
      ) : filtered.length === 0 ? (
        <div className={SOFT_CARD}>
          <EmptyState
            icon={HiOutlineCube}
            title={hasFilters ? 'No pieces match' : 'Your catalogue is empty'}
            description={hasFilters ? 'Try another search or category filter.' : 'Add your first piece to start curating the boutique.'}
            action={hasFilters ? (
              <button type="button" onClick={() => { setSearch(''); setCategoryFilter('') }} className={BTN_SECONDARY}>Clear filters</button>
            ) : (
              <button type="button" onClick={openCreate} className={BTN_PRIMARY}><HiPlus size={16} /> Add Product</button>
            )}
          />
        </div>
      ) : (
        <div className={`${SOFT_CARD} overflow-hidden`}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[940px] text-sm">
              <thead className="border-b border-line bg-surface-2/60 text-left">
                <tr>
                  {['Product', 'Category', 'Price', 'Stock', 'Visibility', ''].map((head, i) => (
                    <th key={head || i} className="whitespace-nowrap px-4 py-3.5 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-faint first:pl-5 last:pr-5 last:text-right sm:first:pl-6 sm:last:pr-6">
                      {head}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((product) => (
                  <tr key={product.id} className="transition-colors hover:bg-surface-2/60">
                    <td className="px-4 py-4 pl-5 sm:pl-6">
                      <div className="flex items-center gap-3.5">
                        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-line bg-surface-2">
                          {product.primary_image ? (
                            <img src={product.primary_image} alt="" className="h-full w-full object-cover" />
                          ) : (
                            <span className="grid h-full w-full place-items-center text-ink-faint"><HiOutlinePhotograph size={18} /></span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="max-w-[240px] truncate font-semibold text-ink">{product.name}</p>
                          <p className="mt-0.5 max-w-[240px] truncate text-[11px] text-ink-faint">/{product.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-xs text-ink-soft">{product.category_name || '—'}</td>
                    <td className="whitespace-nowrap px-4 py-4">
                      <p className="font-semibold text-ink">{formatMoney(product.price)}</p>
                      {Number(product.discount_percent) > 0 && (
                        <p className="mt-0.5 text-[11px] font-semibold text-primary-600 dark:text-primary-300">−{product.discount_percent}% sale</p>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4">
                      <Badge tone={product.is_in_stock ? 'sage' : 'rose'} dot>
                        {product.is_in_stock ? 'In Stock' : 'Out of Stock'}
                      </Badge>
                      <p className="mt-1.5 text-[11px] text-ink-faint">{product.stock_count ?? 0} units</p>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex max-w-[220px] flex-wrap gap-1.5">
                        {product.is_featured && <Badge tone="burgundy">Featured</Badge>}
                        {product.is_coming_soon && <Badge tone="gold">Coming Soon</Badge>}
                        {!product.is_active && <Badge tone="rose">Hidden</Badge>}
                        {product.is_active && !product.is_featured && !product.is_coming_soon && (
                          <Badge tone="neutral">Live</Badge>
                        )}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 pr-5 text-right sm:pr-6">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(product)}
                          className={ICON_BTN}
                          aria-label={`Edit ${product.name}`}
                          title="Edit product"
                        >
                          <HiPencil size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(product)}
                          className="grid h-9 w-9 place-items-center rounded-full border border-line bg-surface text-ink-soft transition-all duration-200 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
                          aria-label={`Delete ${product.name}`}
                          title="Delete product"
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
        open={modalOpen}
        onClose={() => { if (!saving) setModalOpen(false) }}
        eyebrow="Catalogue"
        title={editing ? 'Edit Product' : 'Add Product'}
        subtitle={editing ? `Updating “${editing.name}”` : 'A new piece for the HR’s Hub collection'}
        maxWidth="max-w-3xl"
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} disabled={saving} className={BTN_SECONDARY}>Cancel</button>
            <button type="submit" form="admin-product-form" disabled={saving} className={BTN_PRIMARY}>
              {saving ? 'Saving…' : editing ? 'Save Changes' : 'Create Product'}
            </button>
          </>
        }
      >
        <form id="admin-product-form" onSubmit={handleSubmit} className="space-y-6" noValidate>
          {formError && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium leading-relaxed text-rose-700 dark:border-rose-700/30 dark:bg-rose-500/10 dark:text-rose-300">
              <HiOutlineExclamation size={16} className="mt-0.5 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* Basics */}
          <section>
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-primary-600 dark:text-primary-400">The piece</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="label" htmlFor="prod-name">Name *</label>
                <input
                  id="prod-name"
                  value={form.name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="e.g. Velvet Bow Slingback Heel"
                  className="input"
                />
              </div>
              <div>
                <label className="label" htmlFor="prod-slug">Slug</label>
                <input
                  id="prod-slug"
                  value={form.slug}
                  onChange={(e) => { setSlugTouched(true); setForm((prev) => ({ ...prev, slug: cleanSlug(e.target.value) })) }}
                  placeholder="Auto-generated from name"
                  className="input font-mono !text-xs"
                />
                <p className="mt-1.5 text-[11px] text-ink-faint">Used in the product URL. Auto-fills from the name.</p>
              </div>
              <div>
                <label className="label" htmlFor="prod-category">Category *</label>
                <select
                  id="prod-category"
                  value={form.category}
                  onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value, attributes: '{}' }))}
                  className="input"
                >
                  <option value="">Select category</option>
                  {categories.map((parent) => (
                    <optgroup key={parent.id} label={parent.name}>
                      <option value={String(parent.id)}>{parent.name} (General)</option>
                      {(parent.children || []).map((child) => (
                        <option key={child.id} value={String(child.id)}>{child.name}</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* Pricing & stock */}
          <section className="border-t border-line pt-5">
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-primary-600 dark:text-primary-400">Pricing & inventory</p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="label" htmlFor="prod-price">Price (PKR) *</label>
                <input
                  id="prod-price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={(e) => setForm((prev) => ({ ...prev, price: e.target.value }))}
                  placeholder="0"
                  className="input"
                />
              </div>
              <div>
                <label className="label" htmlFor="prod-discount">Discount %</label>
                <input
                  id="prod-discount"
                  type="number"
                  min="0"
                  max="100"
                  value={form.discount_percent}
                  onChange={(e) => setForm((prev) => ({ ...prev, discount_percent: parseInt(e.target.value, 10) || 0 }))}
                  className="input"
                />
              </div>
              <div>
                <label className="label" htmlFor="prod-stock">Stock Count</label>
                <input
                  id="prod-stock"
                  type="number"
                  min="0"
                  value={form.stock_count}
                  onChange={(e) => setForm((prev) => ({ ...prev, stock_count: parseInt(e.target.value, 10) || 0 }))}
                  className="input"
                />
              </div>
              <div>
                <label className="label" htmlFor="prod-gender">Gender</label>
                <select
                  id="prod-gender"
                  value={form.gender}
                  onChange={(e) => setForm((prev) => ({ ...prev, gender: e.target.value }))}
                  className="input"
                >
                  {GENDER_CHOICES.map((g) => <option key={g.value} value={g.value}>{g.label}</option>)}
                </select>
              </div>
            </div>
          </section>

          {/* Category-specific attributes */}
          {attrDefs.length > 0 && (
            <section className="border-t border-line pt-5">
              <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-primary-600 dark:text-primary-400">
                {parentCat?.name} attributes
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                {attrDefs.map((def) => (
                  <div key={def.key} className={def.type === 'select_multiple' ? 'sm:col-span-2' : ''}>
                    <label className="label">{def.label}</label>
                    {def.type === 'text' && (
                      <input
                        type="text"
                        value={getAttr(def.key) || ''}
                        onChange={(e) => updateAttr(def.key, e.target.value)}
                        placeholder={def.placeholder || ''}
                        className="input"
                      />
                    )}
                    {def.type === 'select' && (
                      <select
                        value={getAttr(def.key) || ''}
                        onChange={(e) => updateAttr(def.key, e.target.value)}
                        className="input"
                      >
                        <option value="">Select {def.label}</option>
                        {(def.options || []).map((opt) => <option key={opt} value={opt}>{opt}</option>)}
                      </select>
                    )}
                    {def.type === 'select_multiple' && (
                      <div className="flex flex-wrap gap-2">
                        {(def.options || []).map((opt) => {
                          const current = getAttr(def.key)
                          const checked = Array.isArray(current) && current.includes(opt)
                          return (
                            <label
                              key={opt}
                              className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                                checked
                                  ? 'border-primary-600 bg-primary-600 text-white shadow-soft'
                                  : 'border-line bg-surface text-ink-soft hover:border-primary-200 hover:text-primary-600'
                              }`}
                            >
                              <input
                                type="checkbox"
                                className="sr-only"
                                checked={checked}
                                onChange={() => {
                                  const base = Array.isArray(current) ? current : []
                                  updateAttr(def.key, checked ? base.filter((v) => v !== opt) : [...base, opt])
                                }}
                              />
                              {opt}
                            </label>
                          )
                        })}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Descriptions */}
          <section className="border-t border-line pt-5">
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-primary-600 dark:text-primary-400">Story & details</p>
            <div className="space-y-4">
              <div>
                <label className="label" htmlFor="prod-short">Short Description</label>
                <input
                  id="prod-short"
                  value={form.short_description}
                  onChange={(e) => setForm((prev) => ({ ...prev, short_description: e.target.value }))}
                  placeholder="A concise line shown on cards and previews"
                  className="input"
                />
              </div>
              <div>
                <label className="label" htmlFor="prod-desc">Description</label>
                <textarea
                  id="prod-desc"
                  rows={4}
                  value={form.description}
                  onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe the craft, fit, fabric and occasion…"
                  className="input resize-y"
                />
              </div>
            </div>
          </section>

          {/* Images */}
          <section className="border-t border-line pt-5">
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-primary-600 dark:text-primary-400">Imagery</p>
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-surface-2/50 px-5 py-6 text-center transition-colors hover:border-primary-300 hover:bg-primary-50/40 dark:hover:bg-primary-950/20">
              <span className="grid h-11 w-11 place-items-center rounded-full border border-line bg-surface text-primary-600 dark:text-primary-300">
                <HiUpload size={19} />
              </span>
              <span className="mt-2.5 text-sm font-semibold text-ink">Choose images</span>
              <span className="mt-1 text-[11px] text-ink-faint">PNG, JPG or WebP · select multiple files</span>
              <input type="file" multiple accept="image/*" onChange={handleImageSelect} className="sr-only" aria-label="Upload product images" />
            </label>
            {imagePreviews.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-3">
                {imagePreviews.map((src, i) => (
                  <div key={`${src}-${i}`} className="relative h-20 w-20 overflow-hidden rounded-xl border border-line bg-surface-2">
                    <img src={src} alt={`Product preview ${i + 1}`} className="h-full w-full object-cover" />
                    {i === 0 && (
                      <span className="absolute left-1 top-1 rounded-full bg-primary-600 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wide text-white">Primary</span>
                    )}
                    {i >= existingImageCount && (
                      <span className="absolute right-1 top-1 rounded-full bg-luxury-gold px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wide text-luxury-dark">New</span>
                    )}
                  </div>
                ))}
              </div>
            )}
            {editing && (
              <p className="mt-2 text-[11px] text-ink-faint">Existing images stay saved; choosing new files adds them to the gallery.</p>
            )}
          </section>

          {/* Visibility */}
          <section className="border-t border-line pt-5">
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-primary-600 dark:text-primary-400">Visibility</p>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {toggleOptions.map(({ key, label, hint }) => {
                const checked = !!form[key]
                return (
                  <label
                    key={key}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-3 transition-all ${
                      checked
                        ? 'border-primary-300 bg-primary-50/70 dark:border-primary-700/60 dark:bg-primary-950/30'
                        : 'border-line bg-surface-2/40 hover:border-line'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => setForm((prev) => ({ ...prev, [key]: e.target.checked }))}
                      className="h-4 w-4 shrink-0 accent-[#6E1D2C]"
                    />
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-ink">{label}</span>
                      <span className="block text-[11px] text-ink-faint">{hint}</span>
                    </span>
                  </label>
                )
              })}
            </div>
          </section>
        </form>
      </AdminModal>

      {/* Delete confirmation */}
      <AdminModal
        open={!!deleteTarget}
        onClose={() => { if (!deleting) setDeleteTarget(null) }}
        eyebrow="Remove piece"
        title="Delete this product?"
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
              <HiTrash size={15} /> {deleting ? 'Deleting…' : 'Delete Product'}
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
              <span className="font-semibold text-ink">“{deleteTarget.name}”</span> will be permanently removed from the catalogue and storefront. This cannot be undone.
            </p>
          </div>
        )}
      </AdminModal>
    </motion.div>
  )
}
