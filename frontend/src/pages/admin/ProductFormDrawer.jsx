import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import toast from 'react-hot-toast'
import {
  HiOutlineTag, HiOutlineCurrencyDollar, HiOutlineColorSwatch, HiOutlinePhotograph,
  HiX, HiOutlineSave, HiOutlinePlus, HiOutlineTrash, HiOutlineChevronUp,
  HiOutlineChevronDown, HiOutlineCloudUpload, HiOutlineExclamation, HiOutlineCheck,
  HiOutlineRefresh,
} from 'react-icons/hi'
import api from '../../utils/api'
import {
  BTN_PRIMARY, BTN_SECONDARY, getApiError, formatMoney,
} from './adminUi'

const GENDER_CHOICES = [
  { value: 'women', label: 'Women' },
  { value: 'men', label: 'Men' },
  { value: 'unisex', label: 'Unisex' },
]

const HEEL_TYPES = [
  { value: '', label: 'Select heel type' },
  { value: 'stiletto', label: 'Stiletto' },
  { value: 'block', label: 'Block' },
  { value: 'wedge', label: 'Wedge' },
  { value: 'kitten', label: 'Kitten' },
  { value: 'platform', label: 'Platform' },
  { value: 'cone', label: 'Cone' },
]

const SIZE_SUGGESTIONS = ['35', '36', '37', '38', '39', '40', '41', '42']
const HEX_RE = /^#[0-9A-Fa-f]{6}$/
const MAX_IMAGE_SIZE = 8 * 1024 * 1024

const EMPTY_FORM = {
  name: '', slug: '', sku: '', category: '', description: '', short_description: '',
  price: '', discount_percent: 0, gender: 'women', heel_type: '', heel_height: '',
  sizes: [], colors: [], attributes: {},
  stock_count: 0, is_in_stock: true, is_featured: false, is_coming_soon: false,
  is_active: true, meta_title: '', meta_description: '',
}

const TABS = [
  { id: 'basic', label: 'Basic Info', icon: HiOutlineTag },
  { id: 'pricing', label: 'Pricing & Stock', icon: HiOutlineCurrencyDollar },
  { id: 'variants', label: 'Colors & Variants', icon: HiOutlineColorSwatch },
  { id: 'media', label: 'Media / Images', icon: HiOutlinePhotograph },
]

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

function normalizeColor(color) {
  if (typeof color === 'string') return { name: color, hex: '#000000' }
  return {
    name: String(color?.name || color?.label || ''),
    hex: String(color?.hex || color?.hex_code || '#000000'),
  }
}

function FieldError({ message }) {
  if (!message) return null
  return <p role="alert" className="mt-1.5 text-[11px] font-medium leading-relaxed text-rose-600 dark:text-rose-300">{message}</p>
}

function FieldLabel({ htmlFor, children, optional = false }) {
  return (
    <label className="label" htmlFor={htmlFor}>
      {children}
      {optional && <span className="ml-1 normal-case tracking-normal text-ink-faint">optional</span>}
    </label>
  )
}

function ToggleCard({ checked, onChange, label, hint }) {
  return (
    <label
      className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-3 transition-all ${
        checked
          ? 'border-primary-300 bg-primary-50/70 dark:border-primary-700/60 dark:bg-primary-950/30'
          : 'border-line bg-surface-2/40 hover:border-primary-200'
      }`}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 shrink-0 accent-[#6E1D2C]"
      />
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-ink">{label}</span>
        <span className="block text-[11px] leading-snug text-ink-faint">{hint}</span>
      </span>
    </label>
  )
}

function DrawerSkeleton() {
  return (
    <div className="animate-pulse space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className={i === 0 ? 'sm:col-span-2' : ''}>
            <div className="mb-2 h-3 w-24 rounded bg-surface-2" />
            <div className="h-11 rounded-xl bg-surface-2" />
          </div>
        ))}
      </div>
      <div className="h-24 rounded-xl bg-surface-2" />
    </div>
  )
}

export default function ProductFormDrawer({
  open,
  productId,
  categories,
  colors,
  reloadCategories,
  reloadColors,
  onClose,
  onSaved,
}) {
  const [activeTab, setActiveTab] = useState('basic')
  const [loading, setLoading] = useState(false)
  const [savingMode, setSavingMode] = useState('')
  const [form, setForm] = useState(EMPTY_FORM)
  const [mediaItems, setMediaItems] = useState([])
  const [deletedIds, setDeletedIds] = useState([])
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [slugTouched, setSlugTouched] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [sizeInput, setSizeInput] = useState('')
  const [fileDragOver, setFileDragOver] = useState(false)
  const [dragIndex, setDragIndex] = useState(null)
  const [dragOverIndex, setDragOverIndex] = useState(null)
  const fileInputRef = useRef(null)

  // Inline category creation
  const [newCategoryOpen, setNewCategoryOpen] = useState(false)
  const [newCategoryName, setNewCategoryName] = useState('')
  const [newCategoryParent, setNewCategoryParent] = useState('')
  const [newCategoryError, setNewCategoryError] = useState('')
  const [addingCategory, setAddingCategory] = useState(false)

  // Inline color creation
  const [newColorName, setNewColorName] = useState('')
  const [newColorHex, setNewColorHex] = useState('#6E1D2C')
  const [newColorError, setNewColorError] = useState('')
  const [addingColor, setAddingColor] = useState(false)

  const editing = Boolean(productId)
  const saving = Boolean(savingMode)

  const resetDrawerState = useCallback(() => {
    setActiveTab('basic')
    setForm(EMPTY_FORM)
    setMediaItems((prev) => {
      prev.forEach((item) => {
        if (item.type === 'new' && item.url) URL.revokeObjectURL(item.url)
      })
      return []
    })
    setDeletedIds([])
    setFieldErrors({})
    setFormError('')
    setSlugTouched(false)
    setDirty(false)
    setSizeInput('')
    setFileDragOver(false)
    setDragIndex(null)
    setDragOverIndex(null)
    setNewCategoryOpen(false)
    setNewCategoryName('')
    setNewCategoryParent('')
    setNewCategoryError('')
    setNewColorName('')
    setNewColorHex('#6E1D2C')
    setNewColorError('')
    setSavingMode('')
  }, [])

  useEffect(() => {
    if (!open) return undefined
    let cancelled = false
    resetDrawerState()
    if (!productId) {
      setLoading(false)
      return undefined
    }
    setLoading(true)
    api.get(`/dashboard/products/${productId}/`)
      .then(({ data }) => {
        if (cancelled) return
        setForm({
          name: data.name || '',
          slug: data.slug || '',
          sku: data.sku || '',
          category: data.category != null ? String(data.category) : '',
          description: data.description || '',
          short_description: data.short_description || '',
          price: data.price != null ? String(data.price) : '',
          discount_percent: Number(data.discount_percent) || 0,
          gender: data.gender || 'women',
          heel_type: data.heel_type || '',
          heel_height: data.heel_height || '',
          sizes: Array.isArray(data.sizes) ? data.sizes.map(String) : [],
          colors: Array.isArray(data.colors) ? data.colors.map(normalizeColor).filter((c) => c.name) : [],
          attributes: data.attributes && typeof data.attributes === 'object' && !Array.isArray(data.attributes)
            ? data.attributes
            : {},
          stock_count: Number(data.stock_count) || 0,
          is_in_stock: data.is_in_stock ?? true,
          is_featured: data.is_featured ?? false,
          is_coming_soon: data.is_coming_soon ?? false,
          is_active: data.is_active ?? true,
          meta_title: data.meta_title || '',
          meta_description: data.meta_description || '',
        })
        const images = [...(data.images || [])]
          .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
          .map((img) => ({
            key: `existing-${img.id}`,
            type: 'existing',
            id: img.id,
            url: img.image_url || img.image || '',
            alt_text: img.alt_text || '',
          }))
        setMediaItems(images)
        setSlugTouched(true)
        setDirty(false)
      })
      .catch((err) => {
        if (!cancelled) {
          const message = getApiError(err, 'Could not load this product.')
          setFormError(message)
          toast.error(message)
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => { cancelled = true }
  }, [open, productId, resetDrawerState])

  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape' && !saving) requestClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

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

  const selectedCatId = form.category ? Number(form.category) : null
  const selectedCat = flatCats.find((cat) => cat.id === selectedCatId)
  const parentCat = selectedCat?._parent || null
  const attrDefs = selectedCat
    ? (selectedCat.attribute_definitions?.length
      ? selectedCat.attribute_definitions
      : (parentCat?.attribute_definitions || []))
    : []
  const attrCategoryName = selectedCat?._depth === 1 ? selectedCat.name : (parentCat?.name || selectedCat?.name || 'Category')

  const updateForm = useCallback((patch, clearErrorField) => {
    setForm((prev) => ({ ...prev, ...patch }))
    setDirty(true)
    const fields = clearErrorField ? [].concat(clearErrorField) : Object.keys(patch)
    setFieldErrors((prev) => {
      if (!fields.some((field) => prev[field])) return prev
      const next = { ...prev }
      fields.forEach((field) => { delete next[field] })
      return next
    })
  }, [])

  const setField = (name, value) => updateForm({ [name]: value }, name)

  const requestClose = () => {
    if (saving) return
    if (dirty && !window.confirm('Discard your unsaved changes?')) return
    onClose()
  }

  const handleNameChange = (value) => {
    setForm((prev) => ({
      ...prev,
      name: value,
      slug: (!editing && !slugTouched) ? slugify(value) : prev.slug,
    }))
    setDirty(true)
    setFieldErrors((prev) => {
      if (!prev.name) return prev
      const next = { ...prev }
      delete next.name
      return next
    })
  }

  const addFiles = (fileList) => {
    const files = Array.from(fileList || [])
    if (!files.length) return
    const accepted = []
    files.forEach((file) => {
      if (!file.type.startsWith('image/')) {
        toast.error(`${file.name} is not an image.`)
        return
      }
      if (file.size > MAX_IMAGE_SIZE) {
        toast.error(`${file.name} is larger than 8 MB.`)
        return
      }
      accepted.push(file)
    })
    if (!accepted.length) return
    const items = accepted.map((file, i) => ({
      key: `new-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 8)}`,
      type: 'new',
      file,
      name: file.name,
      url: URL.createObjectURL(file),
    }))
    setMediaItems((prev) => [...prev, ...items])
    setDirty(true)
    setFieldErrors((prev) => {
      if (!prev.images) return prev
      const next = { ...prev }
      delete next.images
      return next
    })
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const removeMedia = (index) => {
    setMediaItems((prev) => {
      const target = prev[index]
      if (!target) return prev
      if (target.type === 'new' && target.url) URL.revokeObjectURL(target.url)
      if (target.type === 'existing' && target.id) {
        setDeletedIds((ids) => (ids.includes(target.id) ? ids : [...ids, target.id]))
      }
      return prev.filter((_, i) => i !== index)
    })
    setDirty(true)
  }

  const moveMedia = (from, to) => {
    if (from == null || to == null || from === to || to < 0) return
    setMediaItems((prev) => {
      if (from < 0 || from >= prev.length || to >= prev.length) return prev
      const next = [...prev]
      const [item] = next.splice(from, 1)
      next.splice(to, 0, item)
      return next
    })
    setDirty(true)
  }

  const handleMediaDrop = (e) => {
    e.preventDefault()
    setDragOverIndex(null)
    const from = dragIndex
    setDragIndex(null)
    // Dropping files from the OS rather than reordering an existing tile.
    if (e.dataTransfer?.files?.length) {
      addFiles(e.dataTransfer.files)
      return
    }
    if (from != null) {
      const targetRow = e.currentTarget.closest('[data-media-index]')
      const to = targetRow ? Number(targetRow.dataset.mediaIndex) : dragOverIndex
      moveMedia(from, to)
    }
  }

  const handleDropzoneDrop = (e) => {
    e.preventDefault()
    setFileDragOver(false)
    if (e.dataTransfer?.files?.length) addFiles(e.dataTransfer.files)
  }

  const addSizeTokens = (raw) => {
    const tokens = String(raw || '').split(/[,\n]/).map((s) => s.trim()).filter(Boolean)
    if (!tokens.length) return
    setForm((prev) => {
      const existing = new Set(prev.sizes.map((s) => s.toLowerCase()))
      const next = [...prev.sizes]
      tokens.forEach((token) => {
        const key = token.toLowerCase()
        if (!existing.has(key) && next.length < 50) {
          existing.add(key)
          next.push(token.slice(0, 20))
        }
      })
      return { ...prev, sizes: next }
    })
    setDirty(true)
    setSizeInput('')
    setFieldErrors((prev) => {
      if (!prev.sizes) return prev
      const next = { ...prev }
      delete next.sizes
      return next
    })
  }

  const removeSize = (size) => {
    updateForm({ sizes: form.sizes.filter((s) => s !== size) }, 'sizes')
  }

  const toggleColor = (color) => {
    const normalized = normalizeColor(color)
    if (!normalized.name) return
    const exists = form.colors.some((c) => c.name.toLowerCase() === normalized.name.toLowerCase())
    const next = exists
      ? form.colors.filter((c) => c.name.toLowerCase() !== normalized.name.toLowerCase())
      : [...form.colors, normalized]
    updateForm({ colors: next }, 'colors')
  }

  const removeColor = (name) => {
    updateForm({ colors: form.colors.filter((c) => c.name !== name) }, 'colors')
  }

  const updateAttr = (key, value) => {
    updateForm({ attributes: { ...(form.attributes || {}), [key]: value } }, 'attributes')
  }

  const handleAddCategory = async (e) => {
    e.preventDefault()
    setNewCategoryError('')
    const name = newCategoryName.trim()
    if (!name) {
      setNewCategoryError('Category name is required.')
      return
    }
    setAddingCategory(true)
    try {
      const { data } = await api.post('/dashboard/categories/', {
        name,
        parent: newCategoryParent ? Number(newCategoryParent) : null,
        is_active: true,
      })
      await reloadCategories?.()
      updateForm({ category: String(data.id), attributes: {} }, 'category')
      setNewCategoryName('')
      setNewCategoryParent('')
      setNewCategoryOpen(false)
      toast.success('Category created')
    } catch (err) {
      const message = getApiError(err, 'Could not create category.')
      setNewCategoryError(message)
      toast.error(message)
    } finally {
      setAddingCategory(false)
    }
  }

  const handleAddColor = async (e) => {
    e.preventDefault()
    setNewColorError('')
    const name = newColorName.trim()
    const hex = newColorHex.trim().toUpperCase()
    if (!name) {
      setNewColorError('Color name is required.')
      return
    }
    if (!HEX_RE.test(hex)) {
      setNewColorError('Hex code must look like #RRGGBB.')
      return
    }
    setAddingColor(true)
    try {
      const { data } = await api.post('/dashboard/colors/', { name, hex_code: hex })
      await reloadColors?.()
      const normalized = normalizeColor(data)
      const exists = form.colors.some((c) => c.name.toLowerCase() === normalized.name.toLowerCase())
      updateForm({ colors: exists ? form.colors : [...form.colors, normalized] }, 'colors')
      setNewColorName('')
      setNewColorHex('#6E1D2C')
      toast.success('Color added')
    } catch (err) {
      const message = getApiError(err, 'Could not add color.')
      setNewColorError(message)
      toast.error(message)
    } finally {
      setAddingColor(false)
    }
  }

  const validate = () => {
    const errors = {}
    const name = form.name.trim()
    if (!name) errors.name = 'Product name is required.'
    if (!form.category) errors.category = 'Please choose a category.'
    const price = Number(form.price)
    if (!form.price && form.price !== 0) errors.price = 'Price is required.'
    else if (Number.isNaN(price) || price <= 0) errors.price = 'Enter a valid price greater than 0.'
    const discount = Number(form.discount_percent) || 0
    if (discount < 0 || discount > 100) errors.discount_percent = 'Discount must be between 0 and 100.'
    const stock = Number(form.stock_count)
    if (Number.isNaN(stock) || stock < 0) errors.stock_count = 'Stock count cannot be negative.'
    const slug = cleanSlug(form.slug)
    if (form.slug && !slug) errors.slug = 'Enter a valid slug using letters and numbers.'
    setFieldErrors(errors)
    if (Object.keys(errors).length) {
      const firstField = Object.keys(errors)[0]
      if (['price', 'discount_percent', 'stock_count'].includes(firstField)) setActiveTab('pricing')
      else if (['sizes', 'colors', 'attributes'].includes(firstField)) setActiveTab('variants')
      else setActiveTab('basic')
      return null
    }
    return { name, slug }
  }

  const handleSubmit = async (mode = 'save') => {
    if (saving) return
    setFormError('')
    const validated = validate()
    if (!validated) return

    const forceDraft = mode === 'draft'
    const { name, slug } = validated
    const payload = {
      name,
      slug: slug || undefined,
      sku: form.sku.trim(),
      category: Number(form.category),
      description: form.description.trim(),
      short_description: form.short_description.trim(),
      price: Number(form.price),
      discount_percent: Number(form.discount_percent) || 0,
      gender: form.gender,
      heel_type: form.heel_type,
      heel_height: form.heel_height.trim(),
      sizes: form.sizes,
      colors: form.colors.map((c) => ({ name: c.name, hex: c.hex })),
      attributes: form.attributes || {},
      stock_count: Number(form.stock_count) || 0,
      is_in_stock: !!form.is_in_stock,
      is_featured: !!form.is_featured,
      is_coming_soon: !!form.is_coming_soon,
      is_active: forceDraft ? false : !!form.is_active,
      meta_title: form.meta_title.trim(),
      meta_description: form.meta_description.trim(),
    }
    if (!payload.sku) delete payload.sku
    if (!payload.slug) delete payload.slug

    const newItems = mediaItems.filter((item) => item.type === 'new')
    const newIndexByKey = new Map(newItems.map((item, idx) => [item.key, idx]))
    const imageTokens = mediaItems.map((item) => (
      item.type === 'new' ? `new:${newIndexByKey.get(item.key)}` : item.id
    ))

    setSavingMode(mode)
    try {
      let response
      if (newItems.length > 0) {
        const fd = new FormData()
        Object.entries(payload).forEach(([key, value]) => {
          if (['sizes', 'colors', 'attributes'].includes(key)) {
            fd.append(key, JSON.stringify(value))
          } else if (typeof value === 'boolean' || typeof value === 'number') {
            fd.append(key, String(value))
          } else if (value !== undefined && value !== null) {
            fd.append(key, String(value))
          }
        })
        fd.append('image_order', JSON.stringify(imageTokens))
        fd.append('delete_image_ids', JSON.stringify(deletedIds))
        newItems.forEach((item) => fd.append('images', item.file, item.file.name || 'image.jpg'))
        const multipartConfig = { headers: { 'Content-Type': 'multipart/form-data' } }
        response = editing
          ? await api.patch(`/dashboard/products/${productId}/`, fd, multipartConfig)
          : await api.post('/dashboard/products/', fd, multipartConfig)
      } else {
        const body = { ...payload }
        if (editing) {
          body.delete_image_ids = deletedIds
          body.image_order = imageTokens
        }
        response = editing
          ? await api.patch(`/dashboard/products/${productId}/`, body)
          : await api.post('/dashboard/products/', body)
      }

      const saved = response.data
      toast.success(
        forceDraft
          ? 'Draft saved — hidden from the storefront'
          : editing ? 'Product updated' : 'Product created',
      )
      mediaItems.forEach((item) => {
        if (item.type === 'new' && item.url) URL.revokeObjectURL(item.url)
      })
      onSaved?.(saved, { created: !editing, draft: forceDraft })
    } catch (err) {
      const data = err?.response?.data
      const nextErrors = {}
      if (data && typeof data === 'object' && !Array.isArray(data)) {
        Object.entries(data).forEach(([key, value]) => {
          if (key === 'detail' || key === 'error') return
          const message = Array.isArray(value) ? value.join(' ') : String(value)
          nextErrors[key] = message
        })
      }
      setFieldErrors(nextErrors)
      const message = getApiError(err, 'Could not save this product.')
      setFormError(message)
      toast.error(message)
      if (nextErrors.images || nextErrors.image_order || nextErrors.delete_image_ids) {
        setActiveTab('media')
      } else if (['price', 'discount_percent', 'stock_count', 'is_in_stock'].some((f) => nextErrors[f])) {
        setActiveTab('pricing')
      } else if (['sizes', 'colors', 'attributes'].some((f) => nextErrors[f])) {
        setActiveTab('variants')
      } else if (nextErrors.name || nextErrors.slug || nextErrors.sku || nextErrors.category) {
        setActiveTab('basic')
      }
    } finally {
      setSavingMode('')
    }
  }

  const availableColors = useMemo(() => {
    const map = new Map()
    ;(colors || []).forEach((color) => {
      const normalized = normalizeColor(color)
      if (normalized.name) map.set(normalized.name.toLowerCase(), normalized)
    })
    form.colors.forEach((color) => {
      const key = color.name.toLowerCase()
      if (!map.has(key)) map.set(key, color)
    })
    return Array.from(map.values())
  }, [colors, form.colors])

  const selectedColorNames = useMemo(() => new Set(form.colors.map((c) => c.name.toLowerCase())), [form.colors])

  const discountPrice = useMemo(() => {
    const price = Number(form.price)
    const discount = Number(form.discount_percent) || 0
    if (!price || Number.isNaN(price) || discount <= 0) return null
    return price * (1 - discount / 100)
  }, [form.price, form.discount_percent])

  const totalMedia = mediaItems.length

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[95] flex justify-end bg-[#1A1A2E]/65 backdrop-blur-sm"
          onMouseDown={(e) => { if (e.target === e.currentTarget) requestClose() }}
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label={editing ? 'Edit product' : 'Add product'}
            className="relative flex h-full w-full max-w-3xl flex-col overflow-hidden border-l border-line bg-surface shadow-card"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-line px-4 py-4 sm:px-6 sm:py-5">
              <div className="min-w-0">
                <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.24em] text-primary-600 dark:text-primary-400">
                  Catalogue Studio
                </p>
                <h2 className="truncate font-serif text-2xl font-semibold text-ink sm:text-3xl">
                  {editing ? 'Edit Product' : 'Add Product'}
                </h2>
                <p className="mt-1 hidden text-xs text-ink-soft sm:block">
                  {editing ? 'Update details, pricing, variants and imagery.' : 'A new piece for the HR’s Hub collection.'}
                </p>
              </div>
              <button
                type="button"
                onClick={requestClose}
                disabled={saving}
                aria-label="Close product editor"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line text-ink-soft transition-colors hover:border-primary-200 hover:bg-primary-50 hover:text-primary-600 disabled:opacity-50 dark:hover:bg-primary-950/40 dark:hover:text-primary-300"
              >
                <HiX size={18} />
              </button>
            </div>

            {/* Tabs */}
            <div className="border-b border-line bg-surface-2/45 px-2 sm:px-4">
              <div className="flex gap-1 overflow-x-auto py-2" role="tablist" aria-label="Product sections">
                {TABS.map((tab) => {
                  const Icon = tab.icon
                  const active = activeTab === tab.id
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveTab(tab.id)}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-[11px] font-bold uppercase tracking-[0.1em] transition-all sm:px-3.5 ${
                        active
                          ? 'bg-primary-600 text-white shadow-glow'
                          : 'text-ink-soft hover:bg-surface hover:text-primary-600 dark:hover:text-primary-300'
                      }`}
                    >
                      <Icon size={14} /> {tab.label}
                      {tab.id === 'media' && (
                        <span className={`ml-0.5 rounded-full px-1.5 py-0.5 text-[9px] ${active ? 'bg-white/20' : 'bg-surface-2 text-ink-faint'}`}>
                          {totalMedia}
                        </span>
                      )}
                      {fieldErrors[tab.id === 'basic' ? 'name' : tab.id === 'pricing' ? 'price' : tab.id] && (
                        <span className="h-1.5 w-1.5 rounded-full bg-rose-400" aria-hidden="true" />
                      )}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Body */}
            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6">
              {loading ? (
                <DrawerSkeleton />
              ) : (
                <form
                  id="product-drawer-form"
                  onSubmit={(e) => { e.preventDefault(); handleSubmit('save') }}
                  className="space-y-6"
                  noValidate
                >
                  {formError && (
                    <div className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium leading-relaxed text-rose-700 dark:border-rose-700/30 dark:bg-rose-500/10 dark:text-rose-300">
                      <HiOutlineExclamation size={16} className="mt-0.5 shrink-0" />
                      <span>{formError}</span>
                    </div>
                  )}

                  {activeTab === 'basic' && (
                    <div className="space-y-5">
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                          <FieldLabel htmlFor="pd-name">Product Name *</FieldLabel>
                          <input
                            id="pd-name"
                            value={form.name}
                            onChange={(e) => handleNameChange(e.target.value)}
                            placeholder="e.g. Velvet Bow Slingback Heel"
                            className={`input ${fieldErrors.name ? '!border-rose-400' : ''}`}
                            aria-invalid={!!fieldErrors.name}
                          />
                          <FieldError message={fieldErrors.name} />
                        </div>
                        <div>
                          <FieldLabel htmlFor="pd-slug" optional>Slug</FieldLabel>
                          <input
                            id="pd-slug"
                            value={form.slug}
                            onChange={(e) => { setSlugTouched(true); setField('slug', cleanSlug(e.target.value)) }}
                            placeholder="Auto-generated from name"
                            className={`input font-mono !text-xs ${fieldErrors.slug ? '!border-rose-400' : ''}`}
                            aria-invalid={!!fieldErrors.slug}
                          />
                          <FieldError message={fieldErrors.slug} />
                          <p className="mt-1.5 text-[11px] text-ink-faint">Used in the product URL. Leave blank to auto-create.</p>
                        </div>
                        <div>
                          <FieldLabel htmlFor="pd-sku" optional>SKU</FieldLabel>
                          <input
                            id="pd-sku"
                            value={form.sku}
                            onChange={(e) => setField('sku', e.target.value)}
                            placeholder="e.g. HR-HEEL-001 (auto if blank)"
                            className={`input font-mono !text-xs ${fieldErrors.sku ? '!border-rose-400' : ''}`}
                            aria-invalid={!!fieldErrors.sku}
                          />
                          <FieldError message={fieldErrors.sku} />
                        </div>
                        <div className="sm:col-span-2">
                          <FieldLabel htmlFor="pd-category">Category *</FieldLabel>
                          <div className="flex flex-col gap-2 sm:flex-row">
                            <select
                              id="pd-category"
                              value={form.category}
                              onChange={(e) => updateForm({ category: e.target.value, attributes: {} }, 'category')}
                              className={`input ${fieldErrors.category ? '!border-rose-400' : ''}`}
                              aria-invalid={!!fieldErrors.category}
                            >
                              <option value="">Select category</option>
                              {flatCats.filter((c) => c._depth === 0).map((parent) => (
                                <optgroup key={parent.id} label={parent.name}>
                                  <option value={String(parent.id)}>{parent.name} (General)</option>
                                  {flatCats
                                    .filter((child) => child._depth === 1 && child._parent?.id === parent.id)
                                    .map((child) => (
                                      <option key={child.id} value={String(child.id)}>{child.name}</option>
                                    ))}
                                </optgroup>
                              ))}
                            </select>
                            <button
                              type="button"
                              onClick={() => { setNewCategoryOpen((v) => !v); setNewCategoryError('') }}
                              className={`${BTN_SECONDARY} shrink-0 !px-4 !py-2.5`}
                            >
                              <HiOutlinePlus size={14} /> New Category
                            </button>
                          </div>
                          <FieldError message={fieldErrors.category} />
                          {newCategoryOpen && (
                            <div className="mt-3 rounded-2xl border border-line bg-surface-2/50 p-3.5">
                              <p className="mb-2.5 text-[10px] font-bold uppercase tracking-[0.18em] text-primary-600 dark:text-primary-400">
                                Add a category
                              </p>
                              {newCategoryError && (
                                <p className="mb-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] font-medium text-rose-700 dark:border-rose-700/30 dark:bg-rose-500/10 dark:text-rose-300">
                                  {newCategoryError}
                                </p>
                              )}
                              <div className="grid gap-2.5 sm:grid-cols-2">
                                <input
                                  value={newCategoryName}
                                  onChange={(e) => { setNewCategoryName(e.target.value); if (newCategoryError) setNewCategoryError('') }}
                                  placeholder="Category name"
                                  className="input !py-2.5"
                                  aria-label="New category name"
                                />
                                <select
                                  value={newCategoryParent}
                                  onChange={(e) => setNewCategoryParent(e.target.value)}
                                  className="input !py-2.5"
                                  aria-label="Parent category"
                                >
                                  <option value="">Top-level category</option>
                                  {flatCats.filter((c) => c._depth === 0).map((cat) => (
                                    <option key={cat.id} value={String(cat.id)}>Child of {cat.name}</option>
                                  ))}
                                </select>
                              </div>
                              <div className="mt-2.5 flex justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => { setNewCategoryOpen(false); setNewCategoryError('') }}
                                  disabled={addingCategory}
                                  className="rounded-full px-3 py-1.5 text-[11px] font-semibold text-ink-soft hover:bg-surface disabled:opacity-50"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="button"
                                  onClick={handleAddCategory}
                                  disabled={addingCategory}
                                  className={`${BTN_PRIMARY} !px-4 !py-2`}
                                >
                                  {addingCategory ? 'Adding…' : 'Add Category'}
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                        <div className="sm:col-span-2">
                          <FieldLabel htmlFor="pd-short" optional>Short Description</FieldLabel>
                          <input
                            id="pd-short"
                            value={form.short_description}
                            onChange={(e) => setField('short_description', e.target.value)}
                            placeholder="A concise line shown on cards and previews"
                            className="input"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <FieldLabel htmlFor="pd-desc" optional>Description</FieldLabel>
                          <textarea
                            id="pd-desc"
                            rows={5}
                            value={form.description}
                            onChange={(e) => setField('description', e.target.value)}
                            placeholder="Describe the craft, fit, fabric and occasion…"
                            className="input resize-y"
                          />
                        </div>
                        <div>
                          <FieldLabel htmlFor="pd-gender">Gender</FieldLabel>
                          <select
                            id="pd-gender"
                            value={form.gender}
                            onChange={(e) => setField('gender', e.target.value)}
                            className="input"
                          >
                            {GENDER_CHOICES.map((g) => <option key={g.value} value={g.value}>{g.label}</option>)}
                          </select>
                        </div>
                        <div>
                          <FieldLabel htmlFor="pd-heel-type" optional>Heel Type</FieldLabel>
                          <select
                            id="pd-heel-type"
                            value={form.heel_type}
                            onChange={(e) => setField('heel_type', e.target.value)}
                            className="input"
                          >
                            {HEEL_TYPES.map((h) => <option key={h.value} value={h.value}>{h.label}</option>)}
                          </select>
                        </div>
                        <div>
                          <FieldLabel htmlFor="pd-heel-height" optional>Heel Height</FieldLabel>
                          <input
                            id="pd-heel-height"
                            value={form.heel_height}
                            onChange={(e) => setField('heel_height', e.target.value)}
                            placeholder="e.g. 10 cm"
                            className="input"
                          />
                        </div>
                      </div>

                      <details className="rounded-2xl border border-line bg-surface-2/40 px-4 py-3">
                        <summary className="cursor-pointer text-[10px] font-bold uppercase tracking-[0.18em] text-ink-soft">
                          Search engine details (optional)
                        </summary>
                        <div className="mt-4 grid gap-4">
                          <div>
                            <FieldLabel htmlFor="pd-meta-title" optional>Meta Title</FieldLabel>
                            <input
                              id="pd-meta-title"
                              value={form.meta_title}
                              onChange={(e) => setField('meta_title', e.target.value)}
                              className="input"
                              maxLength={200}
                            />
                          </div>
                          <div>
                            <FieldLabel htmlFor="pd-meta-desc" optional>Meta Description</FieldLabel>
                            <textarea
                              id="pd-meta-desc"
                              rows={2}
                              value={form.meta_description}
                              onChange={(e) => setField('meta_description', e.target.value)}
                              className="input resize-y"
                            />
                          </div>
                        </div>
                      </details>
                    </div>
                  )}

                  {activeTab === 'pricing' && (
                    <div className="space-y-5">
                      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <div>
                          <FieldLabel htmlFor="pd-price">Price (PKR) *</FieldLabel>
                          <input
                            id="pd-price"
                            type="number"
                            min="0"
                            step="0.01"
                            value={form.price}
                            onChange={(e) => setField('price', e.target.value)}
                            placeholder="0"
                            className={`input ${fieldErrors.price ? '!border-rose-400' : ''}`}
                            aria-invalid={!!fieldErrors.price}
                          />
                          <FieldError message={fieldErrors.price} />
                        </div>
                        <div>
                          <FieldLabel htmlFor="pd-discount">Discount %</FieldLabel>
                          <input
                            id="pd-discount"
                            type="number"
                            min="0"
                            max="100"
                            value={form.discount_percent}
                            onChange={(e) => setField('discount_percent', e.target.value)}
                            className={`input ${fieldErrors.discount_percent ? '!border-rose-400' : ''}`}
                            aria-invalid={!!fieldErrors.discount_percent}
                          />
                          <FieldError message={fieldErrors.discount_percent} />
                        </div>
                        <div>
                          <FieldLabel htmlFor="pd-stock">Stock Quantity</FieldLabel>
                          <input
                            id="pd-stock"
                            type="number"
                            min="0"
                            value={form.stock_count}
                            onChange={(e) => setField('stock_count', e.target.value)}
                            className={`input ${fieldErrors.stock_count ? '!border-rose-400' : ''}`}
                            aria-invalid={!!fieldErrors.stock_count}
                          />
                          <FieldError message={fieldErrors.stock_count} />
                        </div>
                      </div>

                      <div className="rounded-2xl border border-line bg-surface-2/50 px-4 py-3.5">
                        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-ink-faint">Sale preview</p>
                        <div className="mt-1.5 flex flex-wrap items-baseline gap-2">
                          {discountPrice != null ? (
                            <>
                              <span className="font-serif text-2xl font-bold text-primary-600 dark:text-primary-300">
                                {formatMoney(discountPrice)}
                              </span>
                              <span className="text-sm text-ink-faint line-through">{formatMoney(form.price || 0)}</span>
                              <span className="rounded-full bg-primary-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary-700 dark:bg-primary-950/50 dark:text-primary-300">
                                −{Number(form.discount_percent) || 0}%
                              </span>
                            </>
                          ) : (
                            <span className="font-serif text-2xl font-bold text-ink">{formatMoney(form.price || 0)}</span>
                          )}
                        </div>
                      </div>

                      <div className="grid gap-2.5 sm:grid-cols-2">
                        <ToggleCard
                          checked={!!form.is_in_stock}
                          onChange={(v) => setField('is_in_stock', v)}
                          label="In Stock"
                          hint="Customers can buy this piece right now"
                        />
                        <ToggleCard
                          checked={!!form.is_active}
                          onChange={(v) => setField('is_active', v)}
                          label="Active / Published"
                          hint="Visible on the storefront catalogue"
                        />
                        <ToggleCard
                          checked={!!form.is_featured}
                          onChange={(v) => setField('is_featured', v)}
                          label="Featured"
                          hint="Highlight in featured edits on the home page"
                        />
                        <ToggleCard
                          checked={!!form.is_coming_soon}
                          onChange={(v) => setField('is_coming_soon', v)}
                          label="Coming Soon"
                          hint="Tease the piece before launch"
                        />
                      </div>
                    </div>
                  )}

                  {activeTab === 'variants' && (
                    <div className="space-y-6">
                      {/* Colors */}
                      <section>
                        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary-600 dark:text-primary-400">Colors</h3>
                            <p className="mt-0.5 text-[11px] text-ink-faint">Select available colors or add a new one to your palette.</p>
                          </div>
                          <span className="text-[11px] font-semibold text-ink-soft">{form.colors.length} selected</span>
                        </div>

                        {form.colors.length > 0 && (
                          <div className="mb-3 flex flex-wrap gap-2">
                            {form.colors.map((color) => (
                              <span
                                key={color.name}
                                className="inline-flex items-center gap-1.5 rounded-full border border-primary-200 bg-primary-50 py-1 pl-2 pr-1 text-[11px] font-semibold text-primary-800 dark:border-primary-800/60 dark:bg-primary-950/40 dark:text-primary-200"
                              >
                                <span className="h-3.5 w-3.5 rounded-full border border-black/10" style={{ backgroundColor: color.hex }} />
                                {color.name}
                                <button
                                  type="button"
                                  onClick={() => removeColor(color.name)}
                                  aria-label={`Remove ${color.name}`}
                                  className="grid h-4 w-4 place-items-center rounded-full hover:bg-primary-200/70 dark:hover:bg-primary-800/60"
                                >
                                  <HiX size={11} />
                                </button>
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="flex flex-wrap gap-2">
                          {availableColors.map((color) => {
                            const selected = selectedColorNames.has(color.name.toLowerCase())
                            return (
                              <button
                                key={color.name}
                                type="button"
                                onClick={() => toggleColor(color)}
                                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-all ${
                                  selected
                                    ? 'border-primary-600 bg-primary-600 text-white shadow-soft'
                                    : 'border-line bg-surface text-ink-soft hover:border-primary-200 hover:text-primary-600 dark:hover:text-primary-300'
                                }`}
                                aria-pressed={selected}
                              >
                                <span className="h-3.5 w-3.5 rounded-full border border-black/10" style={{ backgroundColor: color.hex }} />
                                {color.name}
                                {selected && <HiOutlineCheck size={12} />}
                              </button>
                            )
                          })}
                          {availableColors.length === 0 && (
                            <p className="text-xs text-ink-faint">No colors yet — add one below.</p>
                          )}
                        </div>
                        <FieldError message={fieldErrors.colors} />

                        <div className="mt-3 rounded-2xl border border-line bg-surface-2/45 p-3.5">
                          <p className="mb-2.5 text-[10px] font-bold uppercase tracking-[0.18em] text-ink-soft">Add new color</p>
                          {newColorError && (
                            <p className="mb-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] font-medium text-rose-700 dark:border-rose-700/30 dark:bg-rose-500/10 dark:text-rose-300">
                              {newColorError}
                            </p>
                          )}
                          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                            <input
                              value={newColorName}
                              onChange={(e) => { setNewColorName(e.target.value); if (newColorError) setNewColorError('') }}
                              placeholder="Color name e.g. Burgundy"
                              className="input !py-2.5 sm:flex-1"
                              aria-label="New color name"
                            />
                            <div className="flex items-center gap-2">
                              <input
                                type="color"
                                value={HEX_RE.test(newColorHex) ? newColorHex : '#6E1D2C'}
                                onChange={(e) => setNewColorHex(e.target.value.toUpperCase())}
                                className="h-10 w-11 cursor-pointer rounded-xl border border-line bg-surface p-1"
                                aria-label="Pick color"
                              />
                              <input
                                value={newColorHex}
                                onChange={(e) => { setNewColorHex(e.target.value.toUpperCase()); if (newColorError) setNewColorError('') }}
                                placeholder="#6E1D2C"
                                className="input !w-28 !py-2.5 font-mono !text-xs"
                                aria-label="Hex code"
                                maxLength={7}
                              />
                              <button
                                type="button"
                                onClick={handleAddColor}
                                disabled={addingColor}
                                className={`${BTN_PRIMARY} !px-4 !py-2.5`}
                              >
                                <HiOutlinePlus size={14} /> {addingColor ? 'Adding…' : 'Add'}
                              </button>
                            </div>
                          </div>
                        </div>
                      </section>

                      {/* Sizes */}
                      <section className="border-t border-line pt-5">
                        <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary-600 dark:text-primary-400">Sizes</h3>
                        <p className="mt-0.5 text-[11px] text-ink-faint">Press Enter or comma to add sizes.</p>
                        <div className="mt-2.5 flex flex-wrap gap-2">
                          {form.sizes.map((size) => (
                            <span key={size} className="inline-flex items-center gap-1 rounded-full border border-line bg-surface-2 px-3 py-1.5 text-xs font-semibold text-ink">
                              {size}
                              <button
                                type="button"
                                onClick={() => removeSize(size)}
                                aria-label={`Remove size ${size}`}
                                className="grid h-4 w-4 place-items-center rounded-full text-ink-faint hover:bg-line hover:text-ink"
                              >
                                <HiX size={11} />
                              </button>
                            </span>
                          ))}
                        </div>
                        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                          <input
                            value={sizeInput}
                            onChange={(e) => setSizeInput(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ',') {
                                e.preventDefault()
                                addSizeTokens(sizeInput)
                              }
                            }}
                            placeholder="e.g. 37, 38, 39"
                            className="input !py-2.5 sm:max-w-xs"
                            aria-label="Add sizes"
                          />
                          <button
                            type="button"
                            onClick={() => addSizeTokens(sizeInput)}
                            className={`${BTN_SECONDARY} !py-2.5`}
                          >
                            <HiOutlinePlus size={14} /> Add Size
                          </button>
                        </div>
                        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                          <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-faint">Quick add:</span>
                          {SIZE_SUGGESTIONS.map((size) => (
                            <button
                              key={size}
                              type="button"
                              onClick={() => addSizeTokens(size)}
                              disabled={form.sizes.some((s) => s.toLowerCase() === size.toLowerCase())}
                              className="rounded-full border border-line px-2.5 py-1 text-[11px] font-semibold text-ink-soft transition-colors hover:border-primary-200 hover:text-primary-600 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:text-primary-300"
                            >
                              {size}
                            </button>
                          ))}
                        </div>
                        <FieldError message={fieldErrors.sizes} />
                      </section>

                      {/* Category attributes */}
                      {attrDefs.length > 0 && (
                        <section className="border-t border-line pt-5">
                          <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary-600 dark:text-primary-400">
                            {attrCategoryName} attributes
                          </h3>
                          <div className="mt-3 grid gap-4 sm:grid-cols-2">
                            {attrDefs.map((def) => {
                              const value = form.attributes?.[def.key]
                              return (
                                <div key={def.key} className={def.type === 'select_multiple' ? 'sm:col-span-2' : ''}>
                                  <label className="label">{def.label}</label>
                                  {def.type === 'text' && (
                                    <input
                                      type="text"
                                      value={value || ''}
                                      onChange={(e) => updateAttr(def.key, e.target.value)}
                                      placeholder={def.placeholder || ''}
                                      className="input"
                                    />
                                  )}
                                  {def.type === 'select' && (
                                    <select
                                      value={value || ''}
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
                                        const current = Array.isArray(value) ? value : []
                                        const checked = current.includes(opt)
                                        return (
                                          <label
                                            key={opt}
                                            className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                                              checked
                                                ? 'border-primary-600 bg-primary-600 text-white shadow-soft'
                                                : 'border-line bg-surface text-ink-soft hover:border-primary-200 hover:text-primary-600 dark:hover:text-primary-300'
                                            }`}
                                          >
                                            <input
                                              type="checkbox"
                                              className="sr-only"
                                              checked={checked}
                                              onChange={() => {
                                                updateAttr(def.key, checked ? current.filter((v) => v !== opt) : [...current, opt])
                                              }}
                                            />
                                            {opt}
                                          </label>
                                        )
                                      })}
                                    </div>
                                  )}
                                </div>
                              )
                            })}
                          </div>
                        </section>
                      )}
                    </div>
                  )}

                  {activeTab === 'media' && (
                    <div className="space-y-4">
                      <div
                        onDragOver={(e) => { e.preventDefault(); setFileDragOver(true) }}
                        onDragLeave={() => setFileDragOver(false)}
                        onDrop={handleDropzoneDrop}
                        className={`rounded-2xl border border-dashed px-5 py-7 text-center transition-colors ${
                          fileDragOver
                            ? 'border-primary-500 bg-primary-50/70 dark:bg-primary-950/30'
                            : 'border-line bg-surface-2/45'
                        }`}
                      >
                        <span className="mx-auto grid h-11 w-11 place-items-center rounded-full border border-line bg-surface text-primary-600 dark:text-primary-300">
                          <HiOutlineCloudUpload size={20} />
                        </span>
                        <p className="mt-2.5 text-sm font-semibold text-ink">Drag & drop images here</p>
                        <p className="mt-1 text-[11px] text-ink-faint">or click to browse · JPG, PNG, WebP or GIF · up to 8 MB each</p>
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className={`${BTN_SECONDARY} mt-3 !py-2.5`}
                        >
                          <HiOutlinePlus size={14} /> Choose Images
                        </button>
                        <input
                          ref={fileInputRef}
                          type="file"
                          multiple
                          accept="image/*"
                          onChange={(e) => addFiles(e.target.files)}
                          className="sr-only"
                          aria-label="Upload product images"
                        />
                      </div>
                      <FieldError message={fieldErrors.images} />

                      {mediaItems.length > 0 ? (
                        <>
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-[11px] text-ink-faint">
                              Drag tiles or use arrows to reorder. The first image is the cover.
                            </p>
                            <span className="shrink-0 text-[11px] font-semibold text-ink-soft">{mediaItems.length} images</span>
                          </div>
                          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                            {mediaItems.map((item, index) => (
                              <div
                                key={item.key}
                                data-media-index={index}
                                draggable
                                onDragStart={(e) => {
                                  setDragIndex(index)
                                  e.dataTransfer.effectAllowed = 'move'
                                  try { e.dataTransfer.setData('text/plain', String(index)) } catch { /* noop */ }
                                }}
                                onDragOver={(e) => { e.preventDefault(); setDragOverIndex(index) }}
                                onDragLeave={() => { if (dragOverIndex === index) setDragOverIndex(null) }}
                                onDrop={handleMediaDrop}
                                onDragEnd={() => { setDragIndex(null); setDragOverIndex(null) }}
                                className={`group relative overflow-hidden rounded-2xl border bg-surface-2 transition-all ${
                                  dragOverIndex === index && dragIndex !== index
                                    ? 'border-primary-500 ring-2 ring-primary-500/30'
                                    : 'border-line'
                                } ${dragIndex === index ? 'opacity-50' : ''}`}
                              >
                                <div className="relative aspect-square overflow-hidden bg-surface-2">
                                  {item.url ? (
                                    <img src={item.url} alt={item.name || `Product image ${index + 1}`} className="h-full w-full object-cover" draggable={false} />
                                  ) : (
                                    <span className="grid h-full w-full place-items-center text-ink-faint"><HiOutlinePhotograph size={24} /></span>
                                  )}
                                  {index === 0 && (
                                    <span className="absolute left-2 top-2 rounded-full bg-primary-600 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-white shadow-soft">
                                      Cover
                                    </span>
                                  )}
                                  {item.type === 'new' && (
                                    <span className="absolute bottom-2 left-2 rounded-full bg-luxury-gold px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-luxury-dark">
                                      New
                                    </span>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => removeMedia(index)}
                                    aria-label={`Delete image ${index + 1}`}
                                    title="Delete image"
                                    className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-white/90 text-rose-600 shadow-soft backdrop-blur-sm transition-colors hover:bg-rose-600 hover:text-white"
                                  >
                                    <HiOutlineTrash size={14} />
                                  </button>
                                </div>
                                <div className="flex items-center justify-between gap-1 border-t border-line bg-surface px-2 py-1.5">
                                  <span className="truncate text-[10px] font-semibold text-ink-faint">
                                    {item.name || `Image ${index + 1}`}
                                  </span>
                                  <div className="flex shrink-0 items-center gap-0.5">
                                    <button
                                      type="button"
                                      onClick={() => moveMedia(index, index - 1)}
                                      disabled={index === 0}
                                      aria-label="Move image earlier"
                                      title="Move earlier"
                                      className="grid h-6 w-6 place-items-center rounded-full text-ink-soft hover:bg-surface-2 disabled:opacity-30"
                                    >
                                      <HiOutlineChevronUp size={13} />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => moveMedia(index, index + 1)}
                                      disabled={index === mediaItems.length - 1}
                                      aria-label="Move image later"
                                      title="Move later"
                                      className="grid h-6 w-6 place-items-center rounded-full text-ink-soft hover:bg-surface-2 disabled:opacity-30"
                                    >
                                      <HiOutlineChevronDown size={13} />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </>
                      ) : (
                        <p className="rounded-2xl border border-dashed border-line px-4 py-5 text-center text-xs text-ink-faint">
                          No images yet. Add your first photo — it will become the cover image.
                        </p>
                      )}
                    </div>
                  )}
                </form>
              )}
            </div>

            {/* Sticky footer */}
            <div className="flex flex-col gap-3 border-t border-line bg-surface/95 px-4 py-4 shadow-[0_-12px_30px_-24px_rgba(28,25,23,0.4)] backdrop-blur-md sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <p className="text-[11px] text-ink-faint">
                {dirty ? 'You have unsaved changes.' : (editing ? 'All changes saved.' : 'Fill in the details and save.')}
              </p>
              <div className="flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={requestClose}
                  disabled={saving}
                  className={BTN_SECONDARY}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleSubmit('draft')}
                  disabled={saving || loading}
                  className={BTN_SECONDARY}
                >
                  {savingMode === 'draft' ? (
                    <><HiOutlineRefresh size={14} className="animate-spin" /> Saving…</>
                  ) : (
                    <><HiOutlineSave size={14} /> Save Draft</>
                  )}
                </button>
                <button
                  type="submit"
                  form="product-drawer-form"
                  disabled={saving || loading}
                  className={BTN_PRIMARY}
                >
                  {savingMode === 'save' ? (
                    <><HiOutlineRefresh size={14} className="animate-spin" /> Saving…</>
                  ) : (
                    <><HiOutlineCheck size={15} /> {editing ? 'Save Changes' : 'Create Product'}</>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
