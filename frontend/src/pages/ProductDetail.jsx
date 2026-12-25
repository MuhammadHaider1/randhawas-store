import { useEffect, useState, useRef, useMemo } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { motion, AnimatePresence } from 'framer-motion'
import {
  HiStar, HiMinus, HiPlus, HiOutlineShoppingBag, HiOutlineCamera, HiOutlineX, HiOutlineClock,
  HiOutlineTruck, HiOutlineShieldCheck, HiOutlineChatAlt2, HiOutlineChevronDown, HiOutlineChevronRight,
  HiOutlineArrowLeft, HiHeart, HiOutlineHeart, HiOutlineLightningBolt, HiOutlineSparkles, HiOutlineChat,
} from 'react-icons/hi'
import toast from 'react-hot-toast'
import { fetchProduct, clearCurrent } from '../store/productSlice'
import { addToCart, getProductStock, getProductQuantityInCart } from '../store/cartSlice'
import { toggleWishlist } from '../store/wishlistSlice'
import api from '../utils/api'
import { trackViewContent, trackAddToCart } from '../utils/tiktok'
import ProductCard from '../components/product/ProductCard'
import Seo from '../components/seo/Seo'
import { DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL, absoluteUrl, breadcrumbSchema, truncate } from '../utils/seo'

const ATTRIBUTE_LABELS = {
  sizes: 'Sizes', heel_type: 'Heel Type', heel_height: 'Heel Height', material: 'Material',
  bag_type: 'Bag Type', fabric: 'Fabric', stitching: 'Stitching', shade: 'Shade', volume: 'Volume',
  fragrance_type: 'Type', weight: 'Weight', size: 'Size',
}

const fmt = (n) => Number(n || 0).toLocaleString('en-PK', { maximumFractionDigits: 2 })

export default function ProductDetail() {
  const { slug } = useParams()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { current: product, currentLoading } = useSelector((s) => s.products)
  const wishlisted = useSelector((s) => (product ? s.wishlist.items.some((i) => i.id === product.id) : false))
  const inCartQty = useSelector((s) => (product ? getProductQuantityInCart(s.cart.items, product.id) : 0))

  const [selectedSize, setSelectedSize] = useState('')
  const [selectedColor, setSelectedColor] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [activeImage, setActiveImage] = useState(0)
  const [openSection, setOpenSection] = useState('description')
  const [related, setRelated] = useState([])

  const [reviewRating, setReviewRating] = useState(0)
  const [reviewName, setReviewName] = useState('')
  const [reviewComment, setReviewComment] = useState('')
  const [reviewImage, setReviewImage] = useState(null)
  const [reviewPreview, setReviewPreview] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const fileRef = useRef(null)

  useEffect(() => {
    dispatch(fetchProduct(slug))
    return () => { dispatch(clearCurrent()) }
  }, [dispatch, slug])

  useEffect(() => {
    setSelectedSize(''); setSelectedColor(''); setQuantity(1); setActiveImage(0); setOpenSection('description')
  }, [product])

  useEffect(() => {
    if (product) trackViewContent(product)
  }, [product])

  // Related products for the current category (fallback: latest pieces)
  useEffect(() => {
    let cancelled = false
    if (!product) { setRelated([]); return undefined }
    ;(async () => {
      let list = []
      try {
        const { data } = await api.get('/products/', { params: { category: product.category } })
        list = (data.results || data || []).filter((p) => p.id !== product.id)
      } catch { /* ignore */ }
      if (list.length === 0) {
        try {
          const { data } = await api.get('/products/', { params: { ordering: '-created_at' } })
          list = (data.results || data || []).filter((p) => p.id !== product.id)
        } catch { /* ignore */ }
      }
      if (!cancelled) setRelated(list.slice(0, 4))
    })()
    return () => { cancelled = true }
  }, [product])

  const detailRows = useMemo(() => {
    if (!product) return []
    const rows = []
    const seen = new Set()
    const push = (key, label, value) => {
      if (value === null || value === undefined || value === '' || seen.has(label)) return
      let display = value
      if (Array.isArray(display)) display = display.join(', ')
      else if (typeof display === 'object') display = JSON.stringify(display)
      if (!display) return
      seen.add(label)
      rows.push({ key, label, value: display })
    }
    push('heel_type', 'Heel Type', product.heel_type)
    push('heel_height', 'Heel Height', product.heel_height)
    if (product.attributes && typeof product.attributes === 'object') {
      Object.entries(product.attributes).forEach(([key, value]) => {
        if (key === 'sizes') return
        push(key, ATTRIBUTE_LABELS[key] || key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()), value)
      })
    }
    return rows
  }, [product])

  /* ------------------------------- loading ------------------------------- */
  if (currentLoading || (!product && slug)) {
    return (
      <>
      <Seo title="Loading Product – HR’s Hub" robots="noindex, follow" />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div className="skeleton mb-6 h-4 w-64" />
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
          <div className="space-y-4">
            <div className="skeleton aspect-[4/5] w-full !rounded-[2rem] sm:aspect-square" />
            <div className="flex gap-3">
              {[1, 2, 3].map((i) => <div key={i} className="skeleton h-20 w-20 !rounded-2xl" />)}
            </div>
          </div>
          <div className="space-y-4 pt-2">
            <div className="skeleton h-3.5 w-28" />
            <div className="skeleton h-10 w-3/4" />
            <div className="skeleton h-4 w-40" />
            <div className="skeleton h-9 w-56" />
            <div className="skeleton h-20 w-full" />
            <div className="flex gap-2">
              {[1, 2, 3, 4].map((i) => <div key={i} className="skeleton h-11 w-14 !rounded-xl" />)}
            </div>
            <div className="skeleton h-14 w-full !rounded-full" />
          </div>
        </div>
      </div>
      </>
    )
  }

  /* ------------------------------ not found ------------------------------ */
  if (!product) {
    return (
      <>
      <Seo
        title="Product Not Found – HR’s Hub"
        description="The piece you’re looking for is no longer available. Explore our latest women’s fashion collection at HR’s Hub."
        robots="noindex, follow"
      />
      <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
        <span className="grid h-20 w-20 place-items-center rounded-full bg-primary-50 text-primary-500 dark:bg-primary-950/50">
          <HiOutlineSparkles size={36} />
        </span>
        <h1 className="mt-6 font-serif text-3xl font-semibold text-ink">Product not found</h1>
        <p className="mt-3 text-sm text-ink-soft">The piece you’re looking for may have moved or is no longer available.</p>
        <Link to="/shop" className="btn-primary mt-7"><HiOutlineArrowLeft size={17} /> Back to Shop</Link>
      </div>
      </>
    )
  }

  const images = product.images?.length ? product.images : (product.primary_image ? [{ image: product.primary_image, alt_text: product.name }] : [])
  const sizes = (product.attributes?.sizes || product.sizes || []).filter((s) => typeof s === 'string' && s.trim())
  const colors = product.colors || []
  const approvedReviews = (product.reviews || []).filter((r) => r.is_approved !== false)
  const isComing = product.is_coming_soon
  const stock = getProductStock(product)
  const inStock = product.is_in_stock !== false && !isComing && (stock === null || stock > 0)
  const remainingStock = stock === null ? null : Math.max(0, stock - inCartQty)
  const maxSelectable = remainingStock === null ? null : Math.max(1, remainingStock)
  const discountAmount = product.has_discount ? Number(product.price) - Number(product.discount_price) : 0

  const normalizedForWishlist = {
    ...product,
    primary_image: images[0]?.image || '',
  }

  const handleWishlist = () => {
    dispatch(toggleWishlist(normalizedForWishlist))
    if (wishlisted) toast('Removed from wishlist', { icon: '💔' })
    else toast.success('Saved to wishlist')
  }

  const buildCartPayload = () => ({ product, size: selectedSize, color: selectedColor, quantity })

  const trackAdd = () => {
    const finalPrice = product.has_discount ? Number(product.discount_price) : Number(product.price)
    trackAddToCart({ id: product.id, name: product.name, price: finalPrice, quantity })
  }

  const validateStock = () => {
    if (!inStock) {
      toast.error(isComing ? `${product.name} is coming soon.` : `${product.name} is out of stock.`)
      return false
    }
    if (stock !== null && inCartQty + quantity > stock) {
      const remaining = Math.max(0, stock - inCartQty)
      toast.error(remaining <= 0
        ? `Only ${stock} in stock — you already have ${inCartQty} in your bag.`
        : `Only ${remaining} more can be added — ${stock} in stock.`)
      return false
    }
    return true
  }

  const handleAdd = () => {
    if (!validateStock()) return
    dispatch(addToCart(buildCartPayload()))
    trackAdd()
    setQuantity(1)
    toast.success('Added to bag!')
  }

  const handleBuyNow = () => {
    if (!validateStock()) return
    dispatch(addToCart(buildCartPayload()))
    trackAdd()
    setQuantity(1)
    navigate('/checkout')
  }

  const handleReviewImage = (e) => {
    const file = e.target.files[0]
    if (file) {
      setReviewImage(file)
      setReviewPreview(URL.createObjectURL(file))
    }
  }

  const handleSubmitReview = async (e) => {
    e.preventDefault()
    if (!reviewRating) { toast.error('Please select a rating'); return }
    if (!reviewName.trim()) { toast.error('Please enter your name'); return }
    if (!reviewComment.trim()) { toast.error('Please write a review'); return }
    setSubmitting(true)
    try {
      const fd = new FormData()
      fd.append('customer_name', reviewName)
      fd.append('rating', reviewRating)
      fd.append('comment', reviewComment)
      if (reviewImage) fd.append('image', reviewImage)
      await api.post(`/products/${slug}/reviews/`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      toast.success('Review submitted! Awaiting approval.')
      setReviewRating(0); setReviewName(''); setReviewComment(''); setReviewImage(null); setReviewPreview('')
    } catch {
      toast.error('Failed to submit review')
    } finally {
      setSubmitting(false)
    }
  }

  const accordions = [
    {
      id: 'description',
      title: 'Description',
      content: product.description
        ? <p className="whitespace-pre-line">{product.description}</p>
        : <p>No detailed description provided for this piece yet. Message us on WhatsApp for more details.</p>,
    },
    {
      id: 'details',
      title: 'Details & Specifications',
      content: detailRows.length > 0 ? (
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
          {detailRows.map((row) => (
            <div key={row.key}>
              <dt className="text-[11px] font-bold uppercase tracking-wider text-ink-faint">{row.label}</dt>
              <dd className="mt-1 text-sm font-semibold text-ink">{row.value}</dd>
            </div>
          ))}
        </dl>
      ) : <p>Full product specifications will be shared soon.</p>,
    },
    {
      id: 'shipping',
      title: 'Shipping & Payment',
      content: (
        <ul className="space-y-2.5">
          <li>• Flat <strong className="text-ink">PKR 300</strong> shipping nationwide across Pakistan.</li>
          <li>• Pay <strong className="text-ink">50% advance</strong> via EasyPaisa, JazzCash, NayaPay or Bank Transfer.</li>
          <li>• Remaining 50% is paid on delivery.</li>
          <li>• Upload your payment receipt at checkout; orders are dispatched once payment is confirmed.</li>
          <li>• Need help? WhatsApp us at +92 341 6275384.</li>
        </ul>
      ),
    },
  ]

  const avgRating = Number(product.average_rating || 0)
  const reviewCount = approvedReviews.length || product.review_count || 0

  /* ------------------------------ SEO meta ------------------------------ */
  const canonicalPath = `/shop/${product.slug}`
  const productUrl = absoluteUrl(canonicalPath)
  const primaryImage = images[0]?.image || product.primary_image || DEFAULT_OG_IMAGE
  const finalPrice = product.has_discount ? Number(product.discount_price) : Number(product.price)
  const seoTitle = product.meta_title || `${product.name} – Buy Online in Pakistan | HR’s Hub`
  const seoDescription = truncate(
    product.meta_description ||
      product.short_description ||
      product.description ||
      `Shop ${product.name} at HR’s Hub – premium women’s fashion with nationwide delivery in Pakistan.`,
    158,
  )
  const availability = isComing
    ? 'https://schema.org/PreOrder'
    : !inStock
      ? 'https://schema.org/OutOfStock'
      : 'https://schema.org/InStock'
  const schemaImages = [...new Set(
    [...images.map((img) => img.image), product.primary_image].filter(Boolean).map(absoluteUrl),
  )]
  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${productUrl}#product`,
    name: product.name,
    url: productUrl,
    mainEntityOfPage: { '@type': 'WebPage', '@id': productUrl },
    description: product.description || product.short_description || `Shop ${product.name} at HR’s Hub.`,
    sku: product.slug,
    ...(product.category_name ? { category: product.category_name } : {}),
    image: schemaImages.length > 0 ? schemaImages : [DEFAULT_OG_IMAGE],
    brand: { '@type': 'Brand', name: SITE_NAME },
    offers: {
      '@type': 'Offer',
      url: productUrl,
      priceCurrency: 'PKR',
      price: String(finalPrice),
      availability,
      itemCondition: 'https://schema.org/NewCondition',
      seller: { '@type': 'Organization', '@id': `${SITE_URL}/#organization`, name: SITE_NAME, url: SITE_URL },
    },
    ...(avgRating > 0 && reviewCount > 0
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: avgRating,
            reviewCount,
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {}),
    ...(approvedReviews.length > 0
      ? {
          review: approvedReviews.slice(0, 5).map((review) => ({
            '@type': 'Review',
            author: { '@type': 'Person', name: review.customer_name || 'Verified Customer' },
            ...(review.created_at ? { datePublished: String(review.created_at).slice(0, 10) } : {}),
            reviewBody: review.comment,
            reviewRating: {
              '@type': 'Rating',
              ratingValue: review.rating,
              bestRating: 5,
              worstRating: 1,
            },
          })),
        }
      : {}),
  }
  const seoSchemas = [
    productSchema,
    breadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Shop', path: '/shop' },
      ...(product.category_name
        ? [{ name: product.category_name, path: product.category ? `/shop?category=${product.category}` : '/shop' }]
        : []),
      { name: product.name, path: canonicalPath },
    ]),
  ]

  return (
    <>
      <Seo
        title={seoTitle}
        description={seoDescription}
        path={canonicalPath}
        image={primaryImage}
        type="product"
        robots={product.is_active === false ? 'noindex, nofollow' : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'}
        schemas={seoSchemas}
      />

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        {/* Breadcrumb */}
        <nav className="mb-6 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-ink-faint" aria-label="Breadcrumb">
          <Link to="/" className="transition-colors hover:text-primary-600">Home</Link>
          <HiOutlineChevronRight size={12} />
          <Link to="/shop" className="transition-colors hover:text-primary-600">Shop</Link>
          {product.category_name && (
            <>
              <HiOutlineChevronRight size={12} />
              <Link to={product.category ? `/shop?category=${product.category}` : '/shop'} className="transition-colors hover:text-primary-600">{product.category_name}</Link>
            </>
          )}
          <HiOutlineChevronRight size={12} />
          <span className="max-w-[200px] truncate text-ink-soft sm:max-w-xs">{product.name}</span>
        </nav>

        <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
          {/* Gallery */}
          <motion.div
            initial={{ opacity: 0, x: -18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="self-start lg:sticky lg:top-32"
          >
            <div className="group relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-line bg-surface-2 shadow-soft sm:aspect-square">
              {images[activeImage] ? (
                <img
                  src={images[activeImage].image}
                  alt={images[activeImage].alt_text || product.name}
                  fetchpriority="high"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.07]"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-primary-50 via-surface-2 to-luxury-gold/20 text-ink-faint dark:from-primary-950/40 dark:via-surface-2 dark:to-luxury-gold/10">
                  <span className="grid h-20 w-20 place-items-center rounded-full bg-surface/80 font-serif text-3xl font-bold text-primary-600 shadow-soft">HR</span>
                  <span className="text-xs font-bold uppercase tracking-[0.2em]">Image coming soon</span>
                </div>
              )}

              {/* Badges */}
              <div className="absolute left-4 top-4 flex flex-col items-start gap-2">
                {isComing ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-luxury-gold px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-luxury-dark shadow-soft">
                    <HiOutlineClock size={14} /> Coming Soon
                  </span>
                ) : product.has_discount ? (
                  <span className="rounded-full bg-primary-600 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-white shadow-soft">
                    Sale · -{product.discount_percent}%
                  </span>
                ) : null}
              </div>

              <button
                type="button"
                onClick={handleWishlist}
                className={`absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full shadow-soft backdrop-blur transition-all duration-300 hover:scale-110 ${
                  wishlisted ? 'bg-surface text-primary-600' : 'bg-surface/85 text-ink-soft hover:text-primary-600'
                }`}
                aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                aria-pressed={wishlisted}
              >
                {wishlisted ? <HiHeart size={21} /> : <HiOutlineHeart size={21} />}
              </button>
            </div>

            {images.length > 1 && (
              <div className="mt-4 flex gap-3 overflow-x-auto pb-1 no-scrollbar">
                {images.map((img, i) => (
                  <button
                    key={img.id || i}
                    type="button"
                    onClick={() => setActiveImage(i)}
                    className={`h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 bg-surface-2 transition-all duration-200 ${
                      i === activeImage
                        ? 'border-primary-500 ring-4 ring-primary-500/15'
                        : 'border-line opacity-75 hover:opacity-100'
                    }`}
                    aria-label={`View image ${i + 1}`}
                  >
                    <img src={img.image} alt="" className="h-full w-full object-cover" loading="lazy" />
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          {/* Info */}
          <motion.div
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, delay: 0.05, ease: 'easeOut' }}
            className="space-y-6"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                {product.category_name && (
                  <span className="section-eyebrow"><HiOutlineSparkles size={13} /> {product.category_name}</span>
                )}
                {product.is_featured && (
                  <span className="rounded-full bg-luxury-gold/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-luxury-gold-deep dark:text-luxury-gold-soft">Featured</span>
                )}
              </div>
              <h1 className="mt-2.5 font-serif text-3xl font-semibold leading-tight text-ink sm:text-4xl lg:text-[2.6rem]">
                {product.name}
              </h1>

              <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-2">
                <div className="flex items-center gap-1.5">
                  <span className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <HiStar key={i} size={18} className={i < Math.round(avgRating) ? 'text-luxury-gold' : 'text-line'} />
                    ))}
                  </span>
                  <span className="text-xs font-semibold text-ink-soft">
                    {avgRating > 0 ? `${avgRating} · ${reviewCount} ${reviewCount === 1 ? 'review' : 'reviews'}` : 'No reviews yet'}
                  </span>
                </div>
                {product.sold_count > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-primary-50 px-2.5 py-1 text-[11px] font-semibold text-primary-700 dark:bg-primary-950/50 dark:text-primary-300">
                    {product.sold_count} sold
                  </span>
                )}
              </div>
            </div>

            {/* Price */}
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              {product.has_discount ? (
                <>
                  <span className="text-3xl font-bold text-primary-600 dark:text-primary-400 sm:text-4xl">PKR {fmt(product.discount_price)}</span>
                  <span className="text-lg text-ink-faint line-through">PKR {fmt(product.price)}</span>
                  <span className="rounded-full bg-primary-50 px-3 py-1 text-xs font-bold text-primary-700 dark:bg-primary-950/60 dark:text-primary-300">
                    Save {product.discount_percent}%{discountAmount > 0 ? ` (PKR ${fmt(discountAmount)})` : ''}
                  </span>
                </>
              ) : (
                <span className="text-3xl font-bold text-ink sm:text-4xl">PKR {fmt(product.price)}</span>
              )}
            </div>

            {product.short_description && (
              <p className="text-[15px] leading-relaxed text-ink-soft">{product.short_description}</p>
            )}

            {/* Coming soon */}
            {isComing && (
              <div className="space-y-3 rounded-2xl border border-luxury-gold/50 bg-luxury-gold/10 p-4 dark:border-luxury-gold/30 dark:bg-luxury-gold/10">
                <div className="flex items-center gap-2.5 text-luxury-gold-deep dark:text-luxury-gold-soft">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-luxury-gold/20"><HiOutlineClock size={19} /></span>
                  <div>
                    <p className="text-sm font-bold">Coming Soon</p>
                    <p className="text-xs text-luxury-gold-deep/80 dark:text-luxury-gold-soft/80">This piece is almost ready — notify us to be first in line.</p>
                  </div>
                </div>
                <a
                  href={`https://wa.me/923416275384?text=${encodeURIComponent(`Hi! Please notify me when "${product.name}" becomes available.`)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-luxury-gold px-4 py-2.5 text-xs font-bold text-luxury-dark transition-colors hover:bg-luxury-gold-deep hover:text-white"
                >
                  <HiOutlineChatAlt2 size={16} /> Notify me on WhatsApp
                </a>
              </div>
            )}

            {!isComing && (
              <div className="space-y-5">
                {/* Colors */}
                {colors.length > 0 && (
                  <div>
                    <h3 className="label">
                      Color {selectedColor && <span className="ml-1 normal-case tracking-normal text-primary-600">— {selectedColor}</span>}
                    </h3>
                    <div className="flex flex-wrap gap-2.5">
                      {colors.map((color) => {
                        const active = selectedColor === color.name
                        return (
                          <button
                            key={color.name}
                            type="button"
                            onClick={() => setSelectedColor(color.name)}
                            className={`grid h-10 w-10 place-items-center rounded-full border-2 transition-all duration-200 ${
                              active ? 'scale-110 border-primary-500 ring-4 ring-primary-500/15' : 'border-line hover:scale-105 hover:border-ink/40'
                            }`}
                            title={color.name}
                            aria-label={`Color ${color.name}`}
                            aria-pressed={active}
                          >
                            <span className="h-7 w-7 rounded-full" style={{ backgroundColor: color.hex }} />
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* Sizes */}
                {sizes.length > 0 && (
                  <div>
                    <h3 className="label">
                      Size {selectedSize && <span className="ml-1 normal-case tracking-normal text-primary-600">— {selectedSize}</span>}
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {sizes.map((size) => {
                        const active = selectedSize === size
                        return (
                          <button
                            key={size}
                            type="button"
                            onClick={() => setSelectedSize(size)}
                            className={`min-w-[3.4rem] rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all duration-200 ${
                              active
                                ? 'border-ink bg-ink text-[#FAF7F2] shadow-soft'
                                : 'border-line bg-surface text-ink-soft hover:border-ink/50 hover:text-ink'
                            }`}
                            aria-pressed={active}
                          >
                            {size}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* Quantity */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="label !mb-0">Quantity</h3>
                    <div className="mt-2 inline-flex items-center rounded-full border border-line bg-surface">
                      <button
                        type="button"
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="grid h-11 w-11 place-items-center rounded-l-full text-ink-soft transition-colors hover:bg-surface-2 hover:text-primary-600"
                        aria-label="Decrease quantity"
                      >
                        <HiMinus size={15} />
                      </button>
                      <span className="w-9 text-center text-sm font-bold text-ink">{quantity}</span>
                      <button
                        type="button"
                        onClick={() => {
                          if (maxSelectable !== null && quantity >= maxSelectable) {
                            if (stock === 0) toast.error(`${product.name} is out of stock.`)
                            else if (remainingStock === 0) toast.error(`Only ${stock} in stock — you already have ${inCartQty} in your bag.`)
                            else toast.error(`Only ${stock} in stock.`)
                            return
                          }
                          setQuantity(quantity + 1)
                        }}
                        className="grid h-11 w-11 place-items-center rounded-r-full text-ink-soft transition-colors hover:bg-surface-2 hover:text-primary-600"
                        aria-label="Increase quantity"
                      >
                        <HiPlus size={15} />
                      </button>
                    </div>
                  </div>
                  <div className="text-right">
                    {inStock ? (
                      stock !== null && stock <= 5 ? (
                        <p className="text-xs font-bold text-amber-600 dark:text-amber-400">Only {stock} left in stock</p>
                      ) : (
                        <p className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                          <span className="h-2 w-2 rounded-full bg-emerald-500" /> In stock — ready to order
                        </p>
                      )
                    ) : (
                      <p className="text-xs font-bold text-red-500">{isComing ? 'Coming Soon' : 'Out of stock'}</p>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={handleAdd}
                    disabled={!inStock}
                    className="btn-primary w-full !py-4 text-[15px]"
                  >
                    <HiOutlineShoppingBag size={20} /> {inStock ? 'Add to Bag' : isComing ? 'Coming Soon' : 'Out of Stock'}
                  </button>
                  <button
                    type="button"
                    onClick={handleBuyNow}
                    disabled={!inStock}
                    className="btn-outline w-full !py-4 text-[15px] disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <HiOutlineLightningBolt size={20} /> Buy It Now
                  </button>
                </div>
              </div>
            )}

            {/* Trust row */}
            <div className="grid grid-cols-1 gap-2.5 rounded-2xl border border-line bg-surface-2 p-4 sm:grid-cols-3">
              {[
                { icon: HiOutlineTruck, label: 'Flat PKR 300', sub: 'Nationwide delivery' },
                { icon: HiOutlineShieldCheck, label: '50% Advance', sub: 'Rest on delivery' },
                { icon: HiOutlineChatAlt2, label: 'WhatsApp Help', sub: '+92 341 6275384' },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-2.5">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary-50 text-primary-600 dark:bg-primary-950/50 dark:text-primary-300">
                    <item.icon size={18} />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-ink">{item.label}</p>
                    <p className="text-[11px] text-ink-soft">{item.sub}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Accordions */}
            <div className="divide-y divide-line rounded-2xl border border-line bg-surface px-5">
              {accordions.map((section) => {
                const isOpen = openSection === section.id
                return (
                  <div key={section.id}>
                    <button
                      type="button"
                      onClick={() => setOpenSection(isOpen ? null : section.id)}
                      className="flex w-full items-center justify-between gap-3 py-4 text-left text-sm font-bold text-ink"
                      aria-expanded={isOpen}
                    >
                      {section.title}
                      <HiOutlineChevronDown size={17} className={`shrink-0 text-ink-faint transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.22 }}
                          className="overflow-hidden"
                        >
                          <div className="pb-5 text-sm leading-relaxed text-ink-soft">{section.content}</div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )
              })}
            </div>
          </motion.div>
        </div>

        {/* ============================ REVIEWS ============================ */}
        <section className="mt-16 border-t border-line pt-14 lg:mt-24">
          <div className="mb-8">
            <span className="section-eyebrow"><HiStar size={14} className="text-luxury-gold" /> Customer love</span>
            <h2 className="section-title mt-2.5">Reviews ({reviewCount})</h2>
          </div>

          <div className="grid gap-8 lg:grid-cols-5 lg:gap-10">
            {/* List */}
            <div className="space-y-5 lg:col-span-3">
              <div className="flex flex-wrap items-center gap-6 rounded-3xl border border-line bg-surface p-6 shadow-soft">
                <div className="text-center">
                  <p className="font-serif text-5xl font-bold leading-none text-ink">{avgRating > 0 ? avgRating.toFixed(1) : '–'}</p>
                  <div className="mt-2 flex justify-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <HiStar key={i} size={17} className={i < Math.round(avgRating) ? 'text-luxury-gold' : 'text-line'} />
                    ))}
                  </div>
                </div>
                <div className="h-14 w-px bg-line hidden sm:block" />
                <div>
                  <p className="text-sm font-bold text-ink">Based on {reviewCount} {reviewCount === 1 ? 'review' : 'reviews'}</p>
                  <p className="mt-1 text-xs text-ink-soft">Every review is read and verified by our team before publishing.</p>
                </div>
              </div>

              {approvedReviews.length > 0 ? (
                <div className="space-y-4">
                  {approvedReviews.map((review) => (
                    <motion.article
                      key={review.id}
                      initial={{ opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.4 }}
                      className="rounded-3xl border border-line bg-surface p-6 shadow-soft"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-primary-500 to-primary-800 font-serif text-sm font-bold text-white">
                            {(review.customer_name || 'C').charAt(0).toUpperCase()}
                          </span>
                          <div>
                            <p className="text-sm font-bold text-ink">{review.customer_name}</p>
                            <div className="mt-0.5 flex gap-0.5">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <HiStar key={i} size={13} className={i < review.rating ? 'text-luxury-gold' : 'text-line'} />
                              ))}
                            </div>
                          </div>
                        </div>
                        {review.created_at && (
                          <span className="text-[11px] font-medium text-ink-faint">
                            {new Date(review.created_at).toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </span>
                        )}
                      </div>
                      <p className="mt-4 text-sm leading-relaxed text-ink-soft">{review.comment}</p>
                      {review.image && (
                        <img src={review.image} alt={`Review by ${review.customer_name}`} className="mt-4 h-24 w-24 rounded-2xl border border-line object-cover" loading="lazy" />
                      )}
                    </motion.article>
                  ))}
                </div>
              ) : (
                <div className="rounded-3xl border border-dashed border-line bg-surface-2/60 px-6 py-10 text-center">
                  <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-primary-50 text-primary-500 dark:bg-primary-950/50">
                    <HiOutlineChat size={26} />
                  </span>
                  <p className="mt-4 font-serif text-xl font-semibold text-ink">No reviews yet</p>
                  <p className="mt-1.5 text-sm text-ink-soft">Owned this piece? Be the first to share your experience.</p>
                </div>
              )}
            </div>

            {/* Form */}
            <div className="lg:col-span-2">
              <form onSubmit={handleSubmitReview} className="space-y-4 rounded-3xl border border-line bg-surface p-6 shadow-soft lg:sticky lg:top-32">
                <div>
                  <h3 className="font-serif text-xl font-semibold text-ink">Write a Review</h3>
                  <p className="mt-1 text-xs text-ink-soft">Share your experience with this piece.</p>
                </div>

                <div>
                  <label className="label">Your Rating</label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button key={star} type="button" onClick={() => setReviewRating(star)} aria-label={`${star} star${star > 1 ? 's' : ''}`} className="rounded-md p-0.5 transition-transform hover:scale-110">
                        <HiStar size={28} className={star <= reviewRating ? 'text-luxury-gold' : 'text-line'} />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="label" htmlFor="review-name">Your Name</label>
                  <input
                    id="review-name"
                    type="text"
                    value={reviewName}
                    onChange={(e) => setReviewName(e.target.value)}
                    placeholder="Enter your name"
                    className="input"
                  />
                </div>

                <div>
                  <label className="label" htmlFor="review-comment">Your Review</label>
                  <textarea
                    id="review-comment"
                    rows={3}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Share your experience…"
                    className="input resize-none"
                  />
                </div>

                <div>
                  <label className="label">Photo <span className="font-medium normal-case tracking-normal text-ink-faint">(optional)</span></label>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-4 py-2.5 text-xs font-semibold text-ink-soft transition-colors hover:border-primary-300 hover:text-primary-600"
                    >
                      <HiOutlineCamera size={17} /> Upload Photo
                    </button>
                    {reviewPreview && (
                      <div className="relative">
                        <img src={reviewPreview} alt="Selected review photo" className="h-14 w-14 rounded-xl object-cover" />
                        <button
                          type="button"
                          onClick={() => { setReviewImage(null); setReviewPreview('') }}
                          className="absolute -right-2 -top-2 grid h-5 w-5 place-items-center rounded-full bg-red-500 text-white"
                          aria-label="Remove photo"
                        >
                          <HiOutlineX size={12} />
                        </button>
                      </div>
                    )}
                    <input ref={fileRef} type="file" accept="image/*" onChange={handleReviewImage} className="hidden" />
                  </div>
                </div>

                <button type="submit" disabled={submitting} className="btn-primary w-full !py-3.5">
                  {submitting ? 'Submitting…' : 'Submit Review'}
                </button>
              </form>
            </div>
          </div>
        </section>

        {/* =========================== RELATED =========================== */}
        {related.length > 0 && (
          <section className="mt-16 border-t border-line pt-14 lg:mt-24">
            <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <span className="section-eyebrow"><HiOutlineSparkles size={14} /> Complete the look</span>
                <h2 className="section-title mt-2.5">You May Also Like</h2>
              </div>
              <Link to="/shop" className="inline-flex items-center gap-2 text-sm font-bold text-primary-600 transition-colors hover:text-primary-700 dark:text-primary-400">
                View all products <HiOutlineChevronRight size={16} />
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
              {related.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          </section>
        )}
      </div>
    </>
  )
}
