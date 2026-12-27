import { useEffect, useMemo, useRef, useState, useCallback } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import {
  HiOutlineAdjustments, HiOutlineX, HiOutlineChevronDown, HiOutlineSearch,
  HiOutlineSparkles, HiOutlineViewGrid, HiOutlineEmojiSad, HiOutlineRefresh,
} from 'react-icons/hi'
import { fetchProducts } from '../store/productSlice'
import ProductCard from '../components/product/ProductCard'
import PageBanner from '../components/layout/PageBanner'
import Seo from '../components/seo/Seo'
import { DEFAULT_OG_IMAGE, absoluteUrl, breadcrumbSchema, truncate, websiteRef } from '../utils/seo'

const SORT_OPTIONS = [
  { value: '-created_at', label: 'Newest first' },
  { value: 'price', label: 'Price: Low to High' },
  { value: '-price', label: 'Price: High to Low' },
  { value: 'name', label: 'Name: A to Z' },
]

const PRICE_PRESETS = [
  { label: 'Under 1,000', min: '', max: '1000' },
  { label: '1,000 – 3,000', min: '1000', max: '3000' },
  { label: '3,000 – 5,000', min: '3000', max: '5000' },
  { label: '5,000+', min: '5000', max: '' },
]

const FILTER_KEYS = ['search', 'category', 'category__parent', 'price__gte', 'price__lte', 'is_featured', 'is_coming_soon']

function FilterPanel({
  catList, activeParent, activeChild, expandedCat, setExpandedCat,
  onSelectParent, onSelectChild, onClearCategories,
  priceMin, priceMax, setPriceMin, setPriceMax, onApplyPrice, onPreset,
  searchParams, toggleFlag, clearAll,
}) {
  const isPresetActive = (preset) =>
    (searchParams.get('price__gte') || '') === String(preset.min) &&
    (searchParams.get('price__lte') || '') === String(preset.max)

  return (
    <div className="space-y-5">
      {/* Categories */}
      <div className="card p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-serif text-lg font-semibold text-ink">Categories</h3>
          {(activeParent || activeChild) && (
            <button type="button" onClick={onClearCategories} className="text-xs font-semibold text-primary-600 hover:underline">
              Reset
            </button>
          )}
        </div>

        <div className="space-y-1">
          <button
            type="button"
            onClick={onClearCategories}
            className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
              !activeParent && !activeChild
                ? 'bg-primary-600 text-white shadow-glow'
                : 'text-ink-soft hover:bg-surface-2 hover:text-ink'
            }`}
          >
            <span className="flex items-center gap-2"><HiOutlineViewGrid size={16} /> All Products</span>
          </button>

          {catList.map((parent) => {
            const isParentActive = activeParent === String(parent.id)
            const hasChildren = parent.children?.length > 0
            const isExpanded = expandedCat === parent.id || isParentActive
            return (
              <div key={parent.id}>
                <button
                  type="button"
                  onClick={() => onSelectParent(parent)}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                    isParentActive
                      ? 'bg-primary-50 text-primary-700 dark:bg-primary-950/50 dark:text-primary-300'
                      : 'text-ink-soft hover:bg-surface-2 hover:text-ink'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    {parent.name}
                    {(parent.product_count || 0) > 0 && (
                      <span className="rounded-full bg-surface-2 px-1.5 py-0.5 text-[10px] font-bold text-ink-faint">{parent.product_count}</span>
                    )}
                  </span>
                  {hasChildren && (
                    <span
                      role="button"
                      tabIndex={0}
                      onClick={(e) => {
                        e.stopPropagation()
                        setExpandedCat(isExpanded ? null : parent.id)
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault(); e.stopPropagation()
                          setExpandedCat(isExpanded ? null : parent.id)
                        }
                      }}
                      className="ml-2 rounded-md p-0.5 text-ink-faint hover:text-primary-600"
                      aria-label={`Toggle ${parent.name} subcategories`}
                    >
                      <HiOutlineChevronDown size={15} className={`transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} />
                    </span>
                  )}
                </button>

                <AnimatePresence initial={false}>
                  {hasChildren && isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="ml-4 mt-1 space-y-0.5 border-l-2 border-line pl-2.5">
                        {parent.children.map((child) => {
                          const isChildActive = activeChild === String(child.id)
                          return (
                            <button
                              key={child.id}
                              type="button"
                              onClick={() => onSelectChild(child)}
                              className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-[13px] transition-colors ${
                                isChildActive
                                  ? 'bg-primary-50 font-semibold text-primary-700 dark:bg-primary-950/50 dark:text-primary-300'
                                  : 'text-ink-soft hover:bg-surface-2 hover:text-ink'
                              }`}
                            >
                              {child.name}
                              {(child.product_count || 0) > 0 && (
                                <span className="text-[10px] font-bold text-ink-faint">{child.product_count}</span>
                              )}
                            </button>
                          )
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      </div>

      {/* Price */}
      <div className="card p-5">
        <h3 className="mb-4 font-serif text-lg font-semibold text-ink">Price Range</h3>
        <div className="flex items-center gap-2.5">
          <div className="relative flex-1">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-ink-faint">PKR</span>
            <input
              type="number"
              min="0"
              inputMode="numeric"
              value={priceMin}
              onChange={(e) => setPriceMin(e.target.value)}
              placeholder="Min"
              aria-label="Minimum price"
              className="input !py-2.5 !pl-11 !pr-2 text-sm"
            />
          </div>
          <span className="text-ink-faint">–</span>
          <div className="relative flex-1">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-ink-faint">PKR</span>
            <input
              type="number"
              min="0"
              inputMode="numeric"
              value={priceMax}
              onChange={(e) => setPriceMax(e.target.value)}
              placeholder="Max"
              aria-label="Maximum price"
              className="input !py-2.5 !pl-11 !pr-2 text-sm"
            />
          </div>
        </div>
        <button type="button" onClick={onApplyPrice} className="btn-primary mt-3 w-full !py-2.5 text-xs">
          Apply Price
        </button>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {PRICE_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => onPreset(preset)}
              className={`rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                isPresetActive(preset)
                  ? 'border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-950/50 dark:text-primary-300'
                  : 'border-line text-ink-soft hover:border-primary-300 hover:text-primary-600'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Availability */}
      <div className="card p-5">
        <h3 className="mb-3 font-serif text-lg font-semibold text-ink">Highlights</h3>
        <div className="space-y-2">
          {[
            { key: 'is_featured', value: 'true', label: 'Featured pieces only' },
            { key: 'is_coming_soon', value: 'true', label: 'Coming soon' },
          ].map((opt) => {
            const active = searchParams.get(opt.key) === opt.value
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => toggleFlag(opt.key, opt.value)}
                className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? 'border-primary-300 bg-primary-50 text-primary-700 dark:border-primary-800 dark:bg-primary-950/40 dark:text-primary-300'
                    : 'border-line text-ink-soft hover:border-primary-200 hover:text-ink'
                }`}
                aria-pressed={active}
              >
                {opt.label}
                <span className={`relative h-5 w-9 rounded-full transition-colors ${active ? 'bg-primary-600' : 'bg-line'}`}>
                  <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${active ? 'left-[1.1rem]' : 'left-0.5'}`} />
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {FILTER_KEYS.some((k) => searchParams.get(k)) && (
        <button type="button" onClick={clearAll} className="flex w-full items-center justify-center gap-2 rounded-full border border-line py-2.5 text-sm font-semibold text-ink-soft transition-colors hover:border-primary-300 hover:text-primary-600">
          <HiOutlineRefresh size={16} /> Clear all filters
        </button>
      )}
    </div>
  )
}

export default function Shop() {
  const dispatch = useDispatch()
  const { items, loading, total, next, categories, siteBanners } = useSelector((s) => s.products)
  const catList = useMemo(() => (Array.isArray(categories) ? categories : []), [categories])
  const shopBanner = siteBanners?.shop || null

  const [searchParams, setSearchParams] = useSearchParams()
  const [mobileFilters, setMobileFilters] = useState(false)
  const [priceMin, setPriceMin] = useState(searchParams.get('price__gte') || '')
  const [priceMax, setPriceMax] = useState(searchParams.get('price__lte') || '')
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '')
  const [expandedCat, setExpandedCat] = useState(null)
  const [page, setPage] = useState(1)
  const [appending, setAppending] = useState(false)
  const skipSearchSync = useRef(false)

  const activeParent = searchParams.get('category__parent')
  const activeChild = searchParams.get('category')
  const activeSearch = searchParams.get('search') || ''
  const ordering = searchParams.get('ordering') || '-created_at'
  const queryString = searchParams.toString()

  /* Fetch whenever URL filters change */
  useEffect(() => {
    const params = Object.fromEntries(new URLSearchParams(queryString).entries())
    delete params.page
    dispatch(fetchProducts(params))
    setPage(1)
    setAppending(false)
  }, [dispatch, queryString])

  /* Keep local price inputs in sync with URL (e.g. when a chip is removed) */
  useEffect(() => {
    setPriceMin(searchParams.get('price__gte') || '')
    setPriceMax(searchParams.get('price__lte') || '')
  }, [searchParams])

  /* Keep local search box in sync with URL (e.g. header search) */
  useEffect(() => {
    if (skipSearchSync.current) { skipSearchSync.current = false; return }
    setSearchInput(searchParams.get('search') || '')
  }, [searchParams])

  /* Pre-expand the parent that owns the active child */
  useEffect(() => {
    if (!activeChild) return
    const parent = catList.find((p) => p.children?.some((c) => String(c.id) === activeChild))
    if (parent) setExpandedCat(parent.id)
  }, [activeChild, catList])

  /* Lock body scroll while mobile filters are open */
  useEffect(() => {
    document.body.style.overflow = mobileFilters ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [mobileFilters])

  /* Debounced search-to-URL */
  useEffect(() => {
    const trimmed = searchInput.trim()
    if (trimmed === activeSearch) return
    const t = setTimeout(() => {
      const params = Object.fromEntries(searchParams.entries())
      if (trimmed) params.search = trimmed
      else delete params.search
      skipSearchSync.current = true
      setSearchParams(params)
    }, 450)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput])

  const updateParams = useCallback((mutate) => {
    const params = Object.fromEntries(searchParams.entries())
    mutate(params)
    setSearchParams(params)
  }, [searchParams, setSearchParams])

  const updateFilter = (key, value) => {
    updateParams((params) => {
      if (!value || params[key] === value) delete params[key]
      else params[key] = value
    })
  }

  const toggleFlag = (key, value) => updateFilter(key, value)

  const selectParent = (parent) => {
    if (parent.children?.length) {
      setExpandedCat((prev) => (prev === parent.id && activeParent !== String(parent.id) ? null : parent.id))
    }
    updateParams((params) => {
      delete params.category
      if (params.category__parent === String(parent.id)) delete params.category__parent
      else params.category__parent = String(parent.id)
    })
  }

  const selectChild = (child) => {
    updateParams((params) => {
      delete params.category__parent
      if (params.category === String(child.id)) delete params.category
      else params.category = String(child.id)
    })
  }

  const clearCategories = () => updateParams((params) => {
    delete params.category__parent
    delete params.category
  })

  const clearAll = () => {
    const params = Object.fromEntries(searchParams.entries())
    FILTER_KEYS.forEach((k) => delete params[k])
    setSearchParams(params)
    setSearchInput('')
  }

  const removeFilterChip = (key) => updateParams((params) => {
    if (key === 'price') { delete params.price__gte; delete params.price__lte }
    else delete params[key]
  })

  const applyPrice = () => {
    const min = priceMin === '' ? null : Number(priceMin)
    const max = priceMax === '' ? null : Number(priceMax)
    if ((min !== null && (Number.isNaN(min) || min < 0)) || (max !== null && (Number.isNaN(max) || max < 0))) {
      toast.error('Please enter a valid price')
      return
    }
    if (min !== null && max !== null && min > max) {
      toast.error('Minimum price cannot be higher than maximum price')
      return
    }
    updateParams((params) => {
      if (min === null) delete params.price__gte; else params.price__gte = String(min)
      if (max === null) delete params.price__lte; else params.price__lte = String(max)
    })
  }

  const applyPreset = (preset) => {
    updateParams((params) => {
      const isActive = (params.price__gte || '') === String(preset.min) && (params.price__lte || '') === String(preset.max)
      if (isActive) { delete params.price__gte; delete params.price__lte }
      else {
        if (preset.min === '') delete params.price__gte; else params.price__gte = String(preset.min)
        if (preset.max === '') delete params.price__lte; else params.price__lte = String(preset.max)
      }
    })
  }

  const setOrdering = (value) => {
    updateParams((params) => {
      if (!value || value === '-created_at') delete params.ordering
      else params.ordering = value
    })
  }

  const loadMore = async () => {
    if (!next || appending || loading) return
    setAppending(true)
    const params = Object.fromEntries(searchParams.entries())
    delete params.page
    params.page = String(page + 1)
    try {
      await dispatch(fetchProducts({ params, append: true })).unwrap()
      setPage((p) => p + 1)
    } catch {
      toast.error('Could not load more products')
    } finally {
      setAppending(false)
    }
  }

  /* Labels */
  const activeParentObj = catList.find((c) => String(c.id) === activeParent)
  const activeChildObj = catList.flatMap((c) => c.children || []).find((c) => String(c.id) === activeChild)
  const activeCategoryName = activeChildObj?.name || activeParentObj?.name

  const filterChips = []
  if (activeSearch) filterChips.push({ key: 'search', label: `Search: “${activeSearch}”` })
  if (activeCategoryName) filterChips.push({ key: activeChild ? 'category' : 'category__parent', label: activeCategoryName })
  if (searchParams.get('price__gte') || searchParams.get('price__lte')) {
    const min = searchParams.get('price__gte'); const max = searchParams.get('price__lte')
    filterChips.push({
      key: 'price',
      label: min && max ? `PKR ${Number(min).toLocaleString('en-PK')} – ${Number(max).toLocaleString('en-PK')}`
        : max ? `Under PKR ${Number(max).toLocaleString('en-PK')}`
        : `From PKR ${Number(min).toLocaleString('en-PK')}`,
    })
  }
  if (searchParams.get('is_featured') === 'true') filterChips.push({ key: 'is_featured', label: 'Featured' })
  if (searchParams.get('is_coming_soon') === 'true') filterChips.push({ key: 'is_coming_soon', label: 'Coming Soon' })

  const heading = activeSearch ? `Results for “${activeSearch}”` : activeCategoryName || 'All Products'

  /* ------------------------------ SEO meta ------------------------------ */
  const activeCategoryObj = activeChildObj || activeParentObj
  const isFeaturedView = searchParams.get('is_featured') === 'true'
  const isComingSoonView = searchParams.get('is_coming_soon') === 'true'
  const hasRefineFilters = ['price__gte', 'price__lte', 'ordering', 'is_featured', 'is_coming_soon']
    .some((key) => searchParams.get(key))
  const isIndexable = !activeSearch && !hasRefineFilters
  const seoPath = activeChild
    ? `/shop?category=${encodeURIComponent(activeChild)}`
    : activeParent
      ? `/shop?category__parent=${encodeURIComponent(activeParent)}`
      : (hasRefineFilters && !activeSearch)
        ? `/shop?${queryString}`
        : '/shop'
  const seoTitle = activeSearch
    ? `Search Results for “${activeSearch}” | HR’s Hub`
    : activeCategoryName
      ? `${activeCategoryName} – Shop Women’s ${activeCategoryName} Online in Pakistan | HR’s Hub`
      : isFeaturedView
        ? 'Featured Women’s Fashion – Handpicked Styles | HR’s Hub'
        : isComingSoonView
          ? 'Coming Soon – New Arrivals Preview | HR’s Hub'
          : 'Shop Women’s Fashion Online in Pakistan – Heels, Bags, Suits & Jewelry | HR’s Hub'
  const seoDescription = truncate(
    activeSearch
      ? `Shop ${activeCategoryName || 'women’s fashion'} matching “${activeSearch}” at HR’s Hub. Flat PKR 300 delivery across Pakistan.`
      : activeCategoryName
        ? `Shop ${activeCategoryName} at HR’s Hub – premium women’s fashion with flat PKR 300 nationwide delivery across Pakistan. Easy 50/50 payment.`
        : 'Explore HR’s Hub collection of women’s heels, handbags, suits, bangles, hijabs, jewelry, makeup & accessories. Flat PKR 300 delivery across Pakistan.',
    158,
  )
  const seoImage = (() => {
    if (!activeCategoryObj) return shopBanner?.image || DEFAULT_OG_IMAGE
    const bannerParentObj = activeChildObj
      ? catList.find((p) => (p.children || []).some((c) => String(c.id) === activeChild))
      : null
    return (
      activeCategoryObj.banner_image || activeCategoryObj.image ||
      bannerParentObj?.banner_image || bannerParentObj?.image ||
      shopBanner?.image || DEFAULT_OG_IMAGE
    )
  })()
  const seoRobots = isIndexable
    ? 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
    : 'noindex, follow'
  const seoSchemas = [
    breadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Shop', path: '/shop' },
      ...(activeCategoryName ? [{ name: activeCategoryName, path: seoPath }] : []),
    ]),
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: seoTitle,
      description: seoDescription,
      url: absoluteUrl(seoPath),
      isPartOf: websiteRef,
      ...(items.length > 0
        ? {
            mainEntity: {
              '@type': 'ItemList',
              numberOfItems: total,
              itemListElement: items.slice(0, 24).map((product, index) => ({
                '@type': 'ListItem',
                position: index + 1,
                url: absoluteUrl(`/shop/${product.slug}`),
                name: product.name,
              })),
            },
          }
        : {}),
    },
  ]

  const panelProps = {
    catList, activeParent, activeChild, expandedCat, setExpandedCat,
    onSelectParent: selectParent, onSelectChild: selectChild, onClearCategories: clearCategories,
    priceMin, priceMax, setPriceMin, setPriceMax, onApplyPrice: applyPrice, onPreset: applyPreset,
    searchParams, toggleFlag, clearAll,
  }

  /* --------------------------- Header banner data --------------------------- */
  const bannerParent = activeParentObj
    || (activeChildObj ? catList.find((p) => (p.children || []).some((c) => String(c.id) === activeChild)) : null)
  const categoryBannerImage = activeCategoryObj?.banner_image || activeCategoryObj?.image
    || bannerParent?.banner_image || bannerParent?.image || ''
  const genericBannerImage = catList.find((c) => c.image)?.image || DEFAULT_OG_IMAGE
  const isAllProductsView = !activeCategoryName && !activeSearch && !isFeaturedView && !isComingSoonView
  const bannerImage = activeCategoryName
    ? categoryBannerImage
    : (isAllProductsView && shopBanner?.image ? shopBanner.image : genericBannerImage)
  const bannerTitle = isAllProductsView && shopBanner?.title ? shopBanner.title : heading
  const bannerBreadcrumbs = [
    { label: 'Home', to: '/' },
    ...(activeCategoryName
      ? [
          { label: 'Shop', to: '/shop' },
          ...(activeChildObj && bannerParent
            ? [{ label: bannerParent.name, to: `/shop?category__parent=${bannerParent.id}` }]
            : []),
          { label: activeCategoryName },
        ]
      : [{ label: 'Shop' }]),
  ]
  const bannerEyebrow = activeCategoryName
    ? 'Category collection'
    : isFeaturedView
      ? 'Handpicked for you'
      : isComingSoonView
        ? 'A sneak peek'
        : 'Curated collection'
  const bannerSubtitle = activeSearch
    ? `Showing pieces matching “${activeSearch}”${activeCategoryName ? ` in ${activeCategoryName}` : ''} — refined for effortless style.`
    : activeCategoryName
      ? `Explore our handpicked ${activeCategoryName} edit — thoughtfully curated to elevate every look, with flat PKR 300 delivery nationwide.`
      : isFeaturedView
        ? 'The pieces our customers love most — a handpicked edit of statement styles and everyday favourites.'
        : isComingSoonView
          ? 'A first look at the newest arrivals on their way to HR’s Hub. Message us to be notified the moment they launch.'
          : isAllProductsView && shopBanner?.subtitle
            ? shopBanner.subtitle
            : 'From statement heels to handcrafted bangles and everyday essentials — discover women’s fashion curated for the modern Pakistani woman.'

  return (
    <div>
      <Seo
        title={seoTitle}
        description={seoDescription}
        path={seoPath}
        image={seoImage}
        robots={seoRobots}
        schemas={seoSchemas}
      />

      {/* Category-aware page banner */}
      <PageBanner
        eyebrow={bannerEyebrow}
        title={bannerTitle}
        subtitle={bannerSubtitle}
        image={bannerImage}
        imageAlt={activeCategoryName ? `${activeCategoryName} collection` : 'HR’s Hub collection'}
        breadcrumbs={bannerBreadcrumbs}
        aside={
          <div className="w-full sm:w-72 lg:w-80">
            <div className="relative">
              <HiOutlineSearch size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/55" />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search this collection…"
                aria-label="Search products"
                className="w-full rounded-full border border-white/20 bg-white/[0.08] py-3 pl-11 pr-4 text-sm text-white placeholder:text-white/50 outline-none backdrop-blur-md transition focus:border-luxury-gold focus:ring-4 focus:ring-luxury-gold/15"
              />
            </div>
            <div className="mt-3 flex items-center gap-3 rounded-2xl border border-white/15 bg-white/[0.07] px-4 py-3 backdrop-blur-md">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-luxury-gold/15 text-luxury-gold">
                <HiOutlineSparkles size={18} />
              </span>
              <div className="min-w-0">
                <p className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-white/50">In this collection</p>
                <p className="text-xs font-semibold leading-snug text-white sm:text-sm">
                  {loading && items.length === 0
                    ? 'Finding pieces…'
                    : `${total} ${total === 1 ? 'piece' : 'pieces'} · flat PKR 300 delivery`}
                </p>
              </div>
            </div>
          </div>
        }
      >
        {bannerParent?.children?.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2">
            <Link
              to={`/shop?category__parent=${bannerParent.id}`}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[11px] font-semibold backdrop-blur-sm transition-all ${
                !activeChild
                  ? 'border-luxury-gold bg-luxury-gold text-luxury-dark'
                  : 'border-white/20 bg-white/[0.07] text-white/80 hover:border-luxury-gold/60 hover:text-white'
              }`}
            >
              All {bannerParent.name}
            </Link>
            {bannerParent.children.map((child) => {
              const isActive = activeChild === String(child.id)
              return (
                <Link
                  key={child.id}
                  to={`/shop?category=${child.id}`}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[11px] font-semibold backdrop-blur-sm transition-all ${
                    isActive
                      ? 'border-luxury-gold bg-luxury-gold text-luxury-dark'
                      : 'border-white/20 bg-white/[0.07] text-white/80 hover:border-luxury-gold/60 hover:text-white'
                  }`}
                >
                  {child.name}
                  {(child.product_count || 0) > 0 && (
                    <span className={`text-[10px] font-bold ${isActive ? 'text-luxury-dark/60' : 'text-white/45'}`}>
                      {child.product_count}
                    </span>
                  )}
                </Link>
              )
            })}
          </div>
        )}
      </PageBanner>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div className="flex gap-8 lg:gap-10">
          {/* Sidebar (desktop) */}
          <aside className="hidden w-64 shrink-0 lg:block xl:w-72">
            <div className="sticky top-32 max-h-[calc(100vh-9rem)] overflow-y-auto pr-1 no-scrollbar">
              <FilterPanel {...panelProps} />
            </div>
          </aside>

          {/* Results */}
          <div className="min-w-0 flex-1">
            {/* Toolbar */}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileFilters(true)}
                  className="btn-soft !px-4 !py-2.5 text-xs lg:hidden"
                >
                  <HiOutlineAdjustments size={17} /> Filters
                  {filterChips.length > 0 && (
                    <span className="grid h-5 min-w-[1.25rem] place-items-center rounded-full bg-primary-600 px-1 text-[10px] font-bold text-white">{filterChips.length}</span>
                  )}
                </button>
                <p className="text-sm text-ink-soft">
                  {loading && items.length === 0 ? 'Finding pieces…' : <>Showing <span className="font-bold text-ink">{items.length}</span> of <span className="font-bold text-ink">{total}</span></>}
                </p>
              </div>

              <div className="relative">
                <select
                  value={ordering}
                  onChange={(e) => setOrdering(e.target.value)}
                  aria-label="Sort products"
                  className="input w-52 cursor-pointer appearance-none !rounded-full !py-2.5 !pl-4 !pr-10 text-xs font-semibold"
                >
                  {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
                <HiOutlineChevronDown size={16} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-faint" />
              </div>
            </div>

            {/* Active chips */}
            <AnimatePresence initial={false}>
              {filterChips.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-5 overflow-hidden"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    {filterChips.map((chip) => (
                      <button
                        key={chip.key}
                        type="button"
                        onClick={() => removeFilterChip(chip.key)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-primary-200 bg-primary-50 px-3.5 py-1.5 text-xs font-semibold text-primary-700 transition-colors hover:bg-primary-100 dark:border-primary-900 dark:bg-primary-950/50 dark:text-primary-300"
                      >
                        {chip.label} <HiOutlineX size={13} />
                      </button>
                    ))}
                    <button type="button" onClick={clearAll} className="ml-1 text-xs font-bold text-ink-faint underline-offset-2 hover:text-primary-600 hover:underline">
                      Clear all
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Grid */}
            {loading && items.length === 0 ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 lg:gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="overflow-hidden rounded-[1.75rem] border border-line bg-surface">
                    <div className="skeleton aspect-[4/5] !rounded-none" />
                    <div className="space-y-2.5 p-5">
                      <div className="skeleton h-3 w-1/3" />
                      <div className="skeleton h-4 w-4/5" />
                      <div className="skeleton h-4 w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : items.length > 0 ? (
              <>
                <motion.div
                  key={queryString}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 lg:gap-6"
                >
                  {items.map((product, i) => (
                    <ProductCard key={product.id} product={product} index={i} />
                  ))}
                </motion.div>

                {next && (
                  <div className="mt-10 flex justify-center">
                    <button type="button" onClick={loadMore} disabled={appending} className="btn-outline !px-8">
                      {appending ? 'Loading…' : 'Load more products'}
                    </button>
                  </div>
                )}
              </>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="card flex flex-col items-center px-6 py-20 text-center"
              >
                <span className="grid h-20 w-20 place-items-center rounded-full bg-primary-50 text-primary-500 dark:bg-primary-950/50 dark:text-primary-300">
                  <HiOutlineEmojiSad size={36} />
                </span>
                <h2 className="mt-6 font-serif text-2xl font-semibold text-ink">No products found</h2>
                <p className="mt-2 max-w-md text-sm text-ink-soft">
                  We couldn’t find anything matching your filters. Try removing a filter or searching for something else.
                </p>
                <button type="button" onClick={clearAll} className="btn-primary mt-6">
                  <HiOutlineRefresh size={17} /> Clear all filters
                </button>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile filters drawer */}
      <AnimatePresence>
        {mobileFilters && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileFilters(false)}
              className="fixed inset-0 z-[85] bg-black/55 backdrop-blur-sm lg:hidden"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 32, stiffness: 320 }}
              className="fixed inset-y-0 right-0 z-[90] flex w-[88%] max-w-sm flex-col bg-canvas lg:hidden"
              aria-label="Product filters"
            >
              <div className="flex items-center justify-between border-b border-line bg-surface px-5 py-4">
                <div>
                  <h2 className="font-serif text-xl font-semibold text-ink">Filters</h2>
                  <p className="text-xs text-ink-faint">{total} products found</p>
                </div>
                <button type="button" onClick={() => setMobileFilters(false)} className="btn-icon" aria-label="Close filters">
                  <HiOutlineX size={22} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-4">
                <FilterPanel {...panelProps} />
              </div>
              <div className="border-t border-line bg-surface p-4">
                <button type="button" onClick={() => setMobileFilters(false)} className="btn-primary w-full !py-3.5">
                  Show {total} {total === 1 ? 'product' : 'products'}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
