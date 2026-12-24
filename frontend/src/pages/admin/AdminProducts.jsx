import { useCallback, useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import {
  HiPlus, HiPencil, HiTrash, HiOutlinePhotograph, HiOutlineRefresh,
  HiOutlineCube, HiOutlineExclamation, HiSearch, HiOutlineDuplicate,
  HiOutlineCheck, HiX, HiOutlineChevronDown,
} from 'react-icons/hi'
import api from '../../utils/api'
import ProductFormDrawer from './ProductFormDrawer'
import {
  SOFT_CARD, BTN_PRIMARY, BTN_SECONDARY, PageHeader, ErrorNote,
  EmptyState, Badge, AdminModal, formatMoney, getApiError, fetchAllPages,
  ICON_BTN, BTN_GHOST,
} from './adminUi'

const STOCK_FILTERS = [
  { value: '', label: 'All stock levels' },
  { value: 'in', label: 'In stock' },
  { value: 'out', label: 'Out of stock' },
  { value: 'low', label: 'Low stock (≤ 5)' },
]

function normalizeListProduct(data) {
  return {
    ...data,
    colors: Array.isArray(data.colors) ? data.colors : [],
    images_count: data.images_count ?? data.images?.length ?? 0,
  }
}

function safeHex(color) {
  const hex = color?.hex || color?.hex_code || '#000000'
  return /^#[0-9A-Fa-f]{6}$/.test(hex) ? hex : '#000000'
}

function FieldError({ message }) {
  if (!message) return null
  return <p className="mt-1 text-[10px] font-medium text-rose-600 dark:text-rose-300">{message}</p>
}

function ProductsSkeleton() {
  return (
    <div className={`${SOFT_CARD} overflow-hidden`}>
      <div className="hidden animate-pulse divide-y divide-line md:block">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 px-5 py-4 sm:px-6">
            <div className="h-12 w-12 shrink-0 rounded-xl bg-surface-2" />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="h-3.5 w-48 max-w-[60%] rounded bg-surface-2" />
              <div className="h-2.5 w-28 rounded bg-surface-2" />
            </div>
            <div className="h-3 w-24 rounded bg-surface-2" />
            <div className="h-3 w-20 rounded bg-surface-2" />
            <div className="h-7 w-24 rounded-full bg-surface-2" />
            <div className="flex gap-2">
              <div className="h-9 w-9 rounded-full bg-surface-2" />
              <div className="h-9 w-9 rounded-full bg-surface-2" />
              <div className="h-9 w-9 rounded-full bg-surface-2" />
            </div>
          </div>
        ))}
      </div>
      <div className="grid animate-pulse gap-3 p-4 md:hidden">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="rounded-2xl border border-line p-4">
            <div className="flex gap-3">
              <div className="h-16 w-16 shrink-0 rounded-xl bg-surface-2" />
              <div className="flex-1 space-y-2 py-1">
                <div className="h-3.5 w-3/4 rounded bg-surface-2" />
                <div className="h-2.5 w-1/2 rounded bg-surface-2" />
                <div className="h-3 w-24 rounded bg-surface-2" />
              </div>
            </div>
            <div className="mt-4 flex justify-between gap-2">
              <div className="h-7 w-24 rounded-full bg-surface-2" />
              <div className="h-7 w-20 rounded-full bg-surface-2" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function ColorDots({ colors }) {
  if (!colors || colors.length === 0) return <span className="text-xs text-ink-faint">—</span>
  const shown = colors.slice(0, 4)
  const extra = colors.length - shown.length
  const label = colors.map((c) => c.name).join(', ')
  return (
    <div className="flex items-center gap-1.5" title={label}>
      <div className="flex -space-x-1.5">
        {shown.map((color, i) => (
          <span
            key={`${color.name}-${i}`}
            className="h-4 w-4 rounded-full border-2 border-surface shadow-sm"
            style={{ backgroundColor: safeHex(color) }}
            aria-hidden="true"
          />
        ))}
      </div>
      <span className="text-[11px] font-medium text-ink-soft">
        {extra > 0 ? `+${extra}` : colors.length}
      </span>
    </div>
  )
}

function StockSwitch({ product, saving, onToggle }) {
  return (
    <div className="flex flex-col items-start gap-1">
      <div className="flex items-center gap-2">
        <button
          type="button"
          role="switch"
          aria-checked={!!product.is_in_stock}
          aria-label={`Toggle stock status for ${product.name}`}
          disabled={saving}
          onClick={(e) => { e.stopPropagation(); onToggle(product) }}
          className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 disabled:opacity-60 ${
            product.is_in_stock ? 'bg-emerald-500' : 'bg-line'
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform duration-200 ${
              product.is_in_stock ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
        <span className={`text-[11px] font-semibold ${product.is_in_stock ? 'text-emerald-700 dark:text-emerald-300' : 'text-ink-faint'}`}>
          {product.is_in_stock ? 'In Stock' : 'Out of Stock'}
        </span>
      </div>
      <span className="text-[10.5px] text-ink-faint">
        {product.stock_count ?? 0} {(product.stock_count ?? 0) === 1 ? 'unit' : 'units'}
      </span>
    </div>
  )
}

function VisibilityBadges({ product }) {
  return (
    <div className="flex max-w-[190px] flex-wrap gap-1.5">
      {!product.is_active && <Badge tone="rose">Draft / Hidden</Badge>}
      {product.is_featured && <Badge tone="burgundy">Featured</Badge>}
      {product.is_coming_soon && <Badge tone="gold">Coming Soon</Badge>}
      {product.is_active && !product.is_featured && !product.is_coming_soon && (
        <Badge tone="neutral">Live</Badge>
      )}
    </div>
  )
}

export default function AdminProducts() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [colors, setColors] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [stockFilter, setStockFilter] = useState('')

  // Quick price editing
  const [priceEditingId, setPriceEditingId] = useState(null)
  const [priceDraft, setPriceDraft] = useState('')
  const [priceSavingId, setPriceSavingId] = useState(null)
  const [priceError, setPriceError] = useState('')

  // Quick stock toggle / duplicate / delete
  const [stockSavingId, setStockSavingId] = useState(null)
  const [duplicatingId, setDuplicatingId] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  // Slide-over editor
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [drawerProductId, setDrawerProductId] = useState(null)

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [prodData, catData, colorData] = await Promise.all([
        fetchAllPages('/dashboard/products/'),
        fetchAllPages('/dashboard/categories/'),
        fetchAllPages('/dashboard/colors/'),
      ])
      setProducts(prodData.map(normalizeListProduct))
      setCategories(catData)
      setColors(colorData)
    } catch (err) {
      setError(getApiError(err, 'Could not load the catalogue.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  const refreshCategories = useCallback(async () => {
    try {
      const data = await fetchAllPages('/dashboard/categories/')
      setCategories(data)
      return data
    } catch (err) {
      toast.error(getApiError(err, 'Could not refresh categories.'))
      return []
    }
  }, [])

  const refreshColors = useCallback(async () => {
    try {
      const data = await fetchAllPages('/dashboard/colors/')
      setColors(data)
      return data
    } catch (err) {
      toast.error(getApiError(err, 'Could not refresh colors.'))
      return []
    }
  }, [])

  const flatCats = useMemo(() => {
    const list = Array.isArray(categories) ? categories : []
    const hasFlatParent = list.some((cat) => 'parent' in cat)
    if (hasFlatParent) {
      const roots = list.filter((cat) => !cat.parent)
      const children = list.filter((cat) => cat.parent)
      return roots.flatMap((root) => [
        { ...root, _depth: 0, _parent: null },
        ...children
          .filter((child) => child.parent === root.id)
          .map((child) => ({ ...child, _depth: 1, _parent: root })),
      ])
    }
    return list.flatMap((root) => [
      { ...root, _depth: 0, _parent: null },
      ...(root.children || []).map((child) => ({ ...child, _depth: 1, _parent: root })),
    ])
  }, [categories])

  const selectedCategoryIds = useMemo(() => {
    if (!categoryFilter) return null
    const rootId = Number(categoryFilter)
    const ids = new Set([rootId])
    const root = flatCats.find((cat) => cat.id === rootId)
    if (root) {
      flatCats.forEach((cat) => {
        if (cat._parent?.id === rootId) ids.add(cat.id)
      })
    }
    categories.forEach((cat) => {
      if (cat.parent === rootId) ids.add(cat.id)
      ;(cat.children || []).forEach((child) => {
        if (cat.id === rootId || child.parent === rootId) ids.add(child.id)
      })
    })
    return ids
  }, [categoryFilter, categories, flatCats])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return products.filter((product) => {
      const matchesSearch = !q || (
        product.name?.toLowerCase().includes(q) ||
        product.sku?.toLowerCase().includes(q) ||
        product.slug?.toLowerCase().includes(q) ||
        product.category_name?.toLowerCase().includes(q)
      )
      const matchesCategory = !selectedCategoryIds || selectedCategoryIds.has(Number(product.category))
      let matchesStock = true
      if (stockFilter === 'in') matchesStock = !!product.is_in_stock
      else if (stockFilter === 'out') matchesStock = !product.is_in_stock
      else if (stockFilter === 'low') matchesStock = Number(product.stock_count || 0) > 0 && Number(product.stock_count || 0) <= 5
      return matchesSearch && matchesCategory && matchesStock
    })
  }, [products, search, selectedCategoryIds, stockFilter])

  const hasFilters = Boolean(search.trim() || categoryFilter || stockFilter)

  const clearFilters = () => {
    setSearch('')
    setCategoryFilter('')
    setStockFilter('')
  }

  const openCreate = () => {
    setDrawerProductId(null)
    setDrawerOpen(true)
  }

  const openEdit = (product) => {
    setDrawerProductId(product.id)
    setDrawerOpen(true)
  }

  const handleSaved = (saved, meta) => {
    const normalized = normalizeListProduct(saved)
    if (meta?.created) {
      setProducts((prev) => [normalized, ...prev])
    } else {
      setProducts((prev) => prev.map((p) => (p.id === saved.id ? { ...p, ...normalized } : p)))
    }
    setDrawerOpen(false)
  }

  const startPriceEdit = (product) => {
    if (priceSavingId) return
    setPriceEditingId(product.id)
    setPriceDraft(product.price != null ? String(product.price) : '')
    setPriceError('')
  }

  const cancelPriceEdit = () => {
    if (priceSavingId) return
    setPriceEditingId(null)
    setPriceDraft('')
    setPriceError('')
  }

  const commitPriceEdit = async (product) => {
    if (priceSavingId) return
    const raw = String(priceDraft || '').trim()
    const value = Number(raw)
    if (!raw || Number.isNaN(value) || value <= 0) {
      setPriceError('Enter a valid price above 0.')
      return
    }
    if (Number(product.price) === value) {
      cancelPriceEdit()
      return
    }
    setPriceSavingId(product.id)
    setPriceError('')
    try {
      const { data } = await api.patch(`/dashboard/products/${product.id}/`, { price: value })
      const normalized = normalizeListProduct(data)
      setProducts((prev) => prev.map((p) => (p.id === product.id ? { ...p, ...normalized } : p)))
      setPriceEditingId(null)
      setPriceDraft('')
      toast.success('Price updated')
    } catch (err) {
      const message = getApiError(err, 'Could not update price.')
      setPriceError(message)
      toast.error(message)
    } finally {
      setPriceSavingId(null)
    }
  }

  const toggleStock = async (product) => {
    setStockSavingId(product.id)
    try {
      const { data } = await api.patch(`/dashboard/products/${product.id}/`, {
        is_in_stock: !product.is_in_stock,
      })
      const normalized = normalizeListProduct(data)
      setProducts((prev) => prev.map((p) => (p.id === product.id ? { ...p, ...normalized } : p)))
      toast.success(data.is_in_stock ? 'Marked as in stock' : 'Marked as out of stock')
    } catch (err) {
      toast.error(getApiError(err, 'Could not update stock status.'))
    } finally {
      setStockSavingId(null)
    }
  }

  const duplicateProduct = async (product) => {
    if (duplicatingId) return
    setDuplicatingId(product.id)
    try {
      const { data } = await api.post(`/dashboard/products/${product.id}/duplicate/`)
      setProducts((prev) => [normalizeListProduct(data), ...prev])
      toast.success(`"${product.name}" duplicated as draft`)
    } catch (err) {
      toast.error(getApiError(err, 'Could not duplicate this product.'))
    } finally {
      setDuplicatingId(null)
    }
  }

  const confirmDelete = async () => {
    if (!deleteTarget || deleting) return
    setDeleting(true)
    try {
      await api.delete(`/dashboard/products/${deleteTarget.id}/`)
      setProducts((prev) => prev.filter((p) => p.id !== deleteTarget.id))
      toast.success(`"${deleteTarget.name}" deleted`)
      setDeleteTarget(null)
    } catch (err) {
      toast.error(getApiError(err, 'Could not delete this product.'))
    } finally {
      setDeleting(false)
    }
  }

  const renderPriceEditor = (product, compact = false) => {
    const editing = priceEditingId === product.id
    if (editing) {
      const saving = priceSavingId === product.id
      return (
        <div className="flex flex-col items-start gap-1" onClick={(e) => e.stopPropagation()}>
          <div className="flex items-center gap-1">
            <input
              type="number"
              min="0"
              step="0.01"
              autoFocus
              value={priceDraft}
              disabled={saving}
              onChange={(e) => { setPriceDraft(e.target.value); if (priceError) setPriceError('') }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') { e.preventDefault(); commitPriceEdit(product) }
                if (e.key === 'Escape') { e.preventDefault(); cancelPriceEdit() }
              }}
              aria-label={`New price for ${product.name}`}
              className={`input !w-24 !px-2.5 !py-1.5 !text-xs ${priceError ? '!border-rose-400' : ''}`}
            />
            <button
              type="button"
              onClick={() => commitPriceEdit(product)}
              disabled={saving}
              aria-label="Save price"
              title="Save price"
              className="grid h-7 w-7 place-items-center rounded-full bg-emerald-600 text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
            >
              {saving ? <HiOutlineRefresh size={13} className="animate-spin" /> : <HiOutlineCheck size={14} />}
            </button>
            <button
              type="button"
              onClick={cancelPriceEdit}
              disabled={saving}
              aria-label="Cancel price edit"
              title="Cancel"
              className="grid h-7 w-7 place-items-center rounded-full border border-line text-ink-soft transition-colors hover:bg-surface-2 disabled:opacity-50"
            >
              <HiX size={13} />
            </button>
          </div>
          <FieldError message={priceError} />
        </div>
      )
    }
    return (
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); startPriceEdit(product) }}
        title="Click to edit price"
        className={`group inline-flex flex-col items-start rounded-lg px-1.5 py-1 text-left transition-colors hover:bg-surface-2 ${compact ? '' : '-ml-1.5'}`}
      >
        <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
          {formatMoney(product.price)}
          <HiPencil size={12} className="text-ink-faint opacity-60 transition-opacity group-hover:opacity-100" />
        </span>
        {Number(product.discount_percent) > 0 && (
          <span className="mt-0.5 text-[10.5px] font-semibold text-primary-600 dark:text-primary-300">
            −{product.discount_percent}% · {formatMoney(product.discount_price)}
          </span>
        )}
      </button>
    )
  }

  const renderActions = (product, mobile = false) => (
    <div className={`inline-flex items-center ${mobile ? 'gap-2' : 'gap-1.5'}`}>
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); openEdit(product) }}
        className={ICON_BTN}
        aria-label={`Edit ${product.name}`}
        title="Edit product"
      >
        <HiPencil size={16} />
      </button>
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); duplicateProduct(product) }}
        disabled={duplicatingId === product.id}
        className={ICON_BTN}
        aria-label={`Duplicate ${product.name}`}
        title="Duplicate product"
      >
        <HiOutlineDuplicate size={16} className={duplicatingId === product.id ? 'animate-pulse' : ''} />
      </button>
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); setDeleteTarget(product) }}
        className="grid h-9 w-9 place-items-center rounded-full border border-line bg-surface text-ink-soft transition-all duration-200 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
        aria-label={`Delete ${product.name}`}
        title="Delete product"
      >
        <HiTrash size={16} />
      </button>
    </div>
  )

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <PageHeader
        eyebrow="Catalogue Studio"
        title="Products"
        subtitle="Manage every piece in the boutique — pricing, stock, variants and imagery — without leaving your dashboard."
        actions={
          <>
            <Badge tone="gold" dot>
              {hasFilters ? `${filtered.length} of ${products.length}` : `${products.length} products`}
            </Badge>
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
      <div className={`${SOFT_CARD} mb-5 flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between sm:p-5`}>
        <div className="relative w-full lg:max-w-md">
          <HiSearch size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by product name, SKU or slug…"
            aria-label="Search products by name or SKU"
            className="input !py-2.5 !pl-10"
          />
        </div>
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <label htmlFor="product-category-filter" className="shrink-0 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-faint">
              Category
            </label>
            <select
              id="product-category-filter"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="input !min-w-[160px] !flex-1 !py-2.5"
            >
              <option value="">All categories</option>
              {flatCats.filter((cat) => cat._depth === 0).map((parent) => (
                <optgroup key={parent.id} label={parent.name}>
                  <option value={String(parent.id)}>{parent.name}</option>
                  {flatCats
                    .filter((child) => child._depth === 1 && child._parent?.id === parent.id)
                    .map((child) => (
                      <option key={child.id} value={String(child.id)}>— {child.name}</option>
                    ))}
                </optgroup>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="product-stock-filter" className="shrink-0 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-faint">
              Stock
            </label>
            <select
              id="product-stock-filter"
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value)}
              className="input !min-w-[150px] !flex-1 !py-2.5"
            >
              {STOCK_FILTERS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>
          {hasFilters && (
            <button type="button" onClick={clearFilters} className={BTN_GHOST}>
              Clear filters
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <ProductsSkeleton />
      ) : filtered.length === 0 ? (
        <div className={SOFT_CARD}>
          <EmptyState
            icon={HiOutlineCube}
            title={hasFilters ? 'No products match' : 'Your catalogue is empty'}
            description={hasFilters ? 'Try a different search, category or stock filter.' : 'Add your first piece to start curating the boutique.'}
            action={hasFilters ? (
              <button type="button" onClick={clearFilters} className={BTN_SECONDARY}>Clear filters</button>
            ) : (
              <button type="button" onClick={openCreate} className={BTN_PRIMARY}><HiPlus size={16} /> Add Product</button>
            )}
          />
        </div>
      ) : (
        <>
          {/* Desktop / tablet table */}
          <div className={`${SOFT_CARD} hidden overflow-hidden md:block`}>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1020px] text-sm">
                <thead className="border-b border-line bg-surface-2/60 text-left">
                  <tr>
                    {['Product', 'Category', 'Price', 'Colors / Variants', 'Stock Status', 'Visibility', ''].map((head, i) => (
                      <th
                        key={head || i}
                        className="whitespace-nowrap px-4 py-3.5 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-faint first:pl-5 last:pr-5 last:text-right sm:first:pl-6 sm:last:pr-6"
                      >
                        {head}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {filtered.map((product) => (
                    <tr key={product.id} className="transition-colors hover:bg-surface-2/55">
                      <td className="px-4 py-4 pl-5 sm:pl-6">
                        <div className="flex items-center gap-3.5">
                          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-line bg-surface-2">
                            {product.primary_image ? (
                              <img src={product.primary_image} alt="" loading="lazy" className="h-full w-full object-cover" />
                            ) : (
                              <span className="grid h-full w-full place-items-center text-ink-faint"><HiOutlinePhotograph size={18} /></span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="max-w-[230px] truncate font-semibold text-ink">{product.name}</p>
                            <p className="mt-0.5 max-w-[230px] truncate font-mono text-[10.5px] text-ink-faint">
                              {product.sku ? `SKU: ${product.sku}` : `/${product.slug}`}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-xs text-ink-soft">
                        {product.category_name || '—'}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4">
                        {renderPriceEditor(product)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4">
                        <ColorDots colors={product.colors} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-4">
                        <StockSwitch
                          product={product}
                          saving={stockSavingId === product.id}
                          onToggle={toggleStock}
                        />
                      </td>
                      <td className="px-4 py-4">
                        <VisibilityBadges product={product} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 pr-5 text-right sm:pr-6">
                        {renderActions(product)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile cards */}
          <div className="grid gap-3 md:hidden">
            {filtered.map((product) => (
              <div key={product.id} className={`${SOFT_CARD} p-4`}>
                <div className="flex items-start gap-3">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-line bg-surface-2">
                    {product.primary_image ? (
                      <img src={product.primary_image} alt="" loading="lazy" className="h-full w-full object-cover" />
                    ) : (
                      <span className="grid h-full w-full place-items-center text-ink-faint"><HiOutlinePhotograph size={20} /></span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-ink">{product.name}</p>
                    <p className="mt-0.5 truncate font-mono text-[10.5px] text-ink-faint">
                      {product.sku ? `SKU: ${product.sku}` : `/${product.slug}`}
                    </p>
                    <p className="mt-1 text-[11px] text-ink-soft">{product.category_name || 'Uncategorised'}</p>
                    <div className="mt-2">{renderPriceEditor(product, true)}</div>
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3 border-t border-line pt-3">
                  <div>
                    <p className="mb-1 text-[9.5px] font-bold uppercase tracking-[0.14em] text-ink-faint">Colors</p>
                    <ColorDots colors={product.colors} />
                  </div>
                  <div>
                    <p className="mb-1 text-[9.5px] font-bold uppercase tracking-[0.14em] text-ink-faint">Stock</p>
                    <StockSwitch
                      product={product}
                      saving={stockSavingId === product.id}
                      onToggle={toggleStock}
                    />
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
                  <VisibilityBadges product={product} />
                  {renderActions(product, true)}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Slide-over product editor */}
      <ProductFormDrawer
        open={drawerOpen}
        productId={drawerProductId}
        categories={categories}
        colors={colors}
        reloadCategories={refreshCategories}
        reloadColors={refreshColors}
        onClose={() => setDrawerOpen(false)}
        onSaved={handleSaved}
      />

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
