import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useSelector } from 'react-redux'
import {
  HiOutlineArrowRight, HiOutlineBookOpen, HiOutlineClock, HiOutlineSparkles,
  HiX, HiOutlineChatAlt2, HiOutlineTag,
} from 'react-icons/hi'
import Seo from '../components/seo/Seo'
import PageBanner from '../components/layout/PageBanner'
import { JOURNAL_POSTS } from '../data/journalPosts'
import api from '../utils/api'
import {
  DEFAULT_OG_IMAGE, SITE_URL, absoluteUrl, breadcrumbSchema, websiteRef,
} from '../utils/seo'

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay: i * 0.07, ease: [0.22, 1, 0.36, 1] },
  }),
}

/** Turn the admin-friendly text format into styled content sections. */
function parseContent(content) {
  if (Array.isArray(content)) return content
  const blocks = String(content || '')
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean)
  const sections = []
  let current = null
  for (const block of blocks) {
    if (/^#{2,3}\s+/.test(block)) {
      current = { heading: block.replace(/^#{2,3}\s+/, '').trim(), paragraphs: [] }
      sections.push(current)
    } else {
      if (!current) {
        current = { heading: '', paragraphs: [] }
        sections.push(current)
      }
      current.paragraphs.push(block.split('\n').map((line) => line.trim()).join(' '))
    }
  }
  if (sections.length === 0) {
    return [{ heading: '', paragraphs: [String(content || '')] }]
  }
  return sections
}

function normalizePost(post) {
  const publishedDate = post.published_at ? new Date(post.published_at) : null
  const validDate = publishedDate && !Number.isNaN(publishedDate.getTime())
  const date = post.date || (
    validDate
      ? publishedDate.toLocaleDateString('en-PK', { day: 'numeric', month: 'long', year: 'numeric' })
      : ''
  )
  return {
    ...post,
    category: post.category || 'Style',
    date,
    published: post.published || (validDate ? publishedDate.toISOString().slice(0, 10) : ''),
    excerpt: post.excerpt || '',
    readTime: post.readTime || post.read_time || post.reading_time || '3 min read',
    content: parseContent(post.content),
    featured: post.featured ?? post.is_featured ?? false,
    coverImage: post.cover_image || post.coverImage || post.image || null,
  }
}

function categoryLookup(catList, categoryName) {
  const target = String(categoryName || '').toLowerCase()
  if (!target) return { parent: null, child: null }
  for (const parent of catList) {
    if (String(parent.name || '').toLowerCase() === target) return { parent, child: null }
    const child = (parent.children || []).find(
      (item) => String(item.name || '').toLowerCase() === target,
    )
    if (child) return { parent, child }
  }
  return { parent: null, child: null }
}

function imageForArticle(catList, categoryName) {
  const { parent, child } = categoryLookup(catList, categoryName)
  if (child?.image) return child.image
  if (parent?.image) return parent.image
  const target = String(categoryName || '').toLowerCase()
  const fuzzy = catList.find((c) => target && String(c.name || '').toLowerCase().includes(target))
  if (fuzzy?.image) return fuzzy.image
  return catList.find((c) => c.image)?.image || ''
}

function ArticleArtwork({ post, catList, className = '', large = false }) {
  const image = post.coverImage || imageForArticle(catList, post.category)
  const { parent, child } = categoryLookup(catList, post.category)
  const categoryLink = child
    ? `/shop?category=${child.id}`
    : parent
      ? `/shop?category__parent=${parent.id}`
      : '/shop'

  if (image) {
    return (
      <div className={`relative overflow-hidden bg-surface-2 ${className}`}>
        <img
          src={image}
          alt={`${post.category} at HR’s Hub`}
          loading={large ? 'eager' : 'lazy'}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1C1917]/70 via-[#1C1917]/10 to-transparent" />
        <div className="pointer-events-none absolute inset-0 bg-noise opacity-[0.03]" />
      </div>
    )
  }

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-primary-700 via-primary-600 to-[#2A0E14] text-white ${className}`}
    >
      <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-luxury-gold/25 blur-3xl" />
      <div className="pointer-events-none absolute inset-0 bg-noise opacity-[0.06]" />
      <div className="relative flex flex-col items-center gap-2 text-center">
        <span className="grid h-16 w-16 place-items-center rounded-full border border-luxury-gold/40 bg-white/10 font-serif text-2xl font-semibold text-luxury-gold-soft backdrop-blur">
          {String(post.category || 'HR').charAt(0)}
        </span>
        <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-luxury-gold-soft">
          {post.category}
        </span>
      </div>
      <span className="sr-only">{categoryLink}</span>
    </div>
  )
}

function ArticleReader({ post, catList, onClose }) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [onClose])

  const image = post.coverImage || imageForArticle(catList, post.category)
  const { parent, child } = categoryLookup(catList, post.category)
  const categoryLink = child
    ? `/shop?category=${child.id}`
    : parent
      ? `/shop?category__parent=${parent.id}`
      : '/shop'

  return createPortal(
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-[110] flex items-end justify-center bg-[#1C1917]/75 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <motion.article
        initial={{ opacity: 0, y: 36 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        role="dialog"
        aria-modal="true"
        aria-label={post.title}
        className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-[2rem] border border-line bg-surface shadow-card sm:max-h-[88vh] sm:rounded-[2rem]"
      >
        <div className="relative h-44 shrink-0 overflow-hidden sm:h-60">
          {image ? (
            <img src={image} alt={`${post.category} collection`} className="h-full w-full object-cover" />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-primary-700 via-primary-600 to-[#2A0E14]" />
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1C1917]/85 via-[#1C1917]/30 to-[#1C1917]/10" />
          <div className="pointer-events-none absolute inset-0 bg-noise opacity-[0.05]" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close article"
            className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full border border-white/25 bg-[#1C1917]/50 text-white backdrop-blur-md transition-colors hover:bg-primary-600"
          >
            <HiX size={19} />
          </button>
          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-luxury-gold px-3 py-1 text-[9.5px] font-bold uppercase tracking-[0.16em] text-luxury-dark">
              <HiOutlineTag size={12} /> {post.category}
            </span>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-6 sm:px-8 sm:py-8">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-faint">
            <span>{post.date}</span>
            <span className="inline-flex items-center gap-1.5"><HiOutlineClock size={13} /> {post.readTime}</span>
          </div>
          <h2 className="mt-3 font-serif text-3xl font-semibold leading-tight text-ink sm:text-4xl">
            {post.title}
          </h2>
          <p className="mt-3.5 text-[15px] leading-relaxed text-ink-soft">
            {post.excerpt}
          </p>
          <div className="mt-6 space-y-6 border-t border-line pt-6">
            {post.content.map((section, index) => (
              <section key={index}>
                {section.heading && (
                  <h3 className="font-serif text-xl font-semibold text-ink sm:text-[1.35rem]">
                    {section.heading}
                  </h3>
                )}
                <div className="mt-2.5 space-y-3.5">
                  {section.paragraphs.map((paragraph, pIndex) => (
                    <p key={pIndex} className="text-sm leading-relaxed text-ink-soft sm:text-[15px]">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-line pt-6">
            <Link to={categoryLink} className="btn-primary !px-6 !py-3 text-xs">
              Shop {post.category} <HiOutlineArrowRight size={15} />
            </Link>
            <a
              href={`https://wa.me/923416275384?text=${encodeURIComponent(`Hi! I loved your article "${post.title}" and would like styling advice.`)}`}
              target="_blank"
              rel="noreferrer"
              className="btn-outline !px-6 !py-3 text-xs"
            >
              <HiOutlineChatAlt2 size={16} /> Ask a stylist
            </a>
          </div>
        </div>
      </motion.article>
    </motion.div>,
    document.body,
  )
}

export default function Blog() {
  const { categories, siteBanners } = useSelector((s) => s.products)
  const catList = useMemo(() => (Array.isArray(categories) ? categories : []), [categories])
  const blogBanner = siteBanners?.blog || null
  const [posts, setPosts] = useState(() => JOURNAL_POSTS.map(normalizePost))
  const [activeCategory, setActiveCategory] = useState('All')
  const [selectedPost, setSelectedPost] = useState(null)
  const postCategories = useMemo(
    () => [...new Set(posts.map((post) => post.category).filter(Boolean))],
    [posts],
  )

  useEffect(() => {
    let active = true
    api.get('/products/blog/')
      .then(({ data }) => {
        if (!active) return
        const list = Array.isArray(data) ? data : (data?.results || [])
        setPosts(list.map(normalizePost))
      })
      .catch(() => {
        // Keep the bundled stories if the blog API is not reachable.
      })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (activeCategory !== 'All' && posts.length > 0 && !posts.some((post) => post.category === activeCategory)) {
      setActiveCategory('All')
    }
  }, [posts, activeCategory])

  useEffect(() => {
    const slug = decodeURIComponent(window.location.hash.replace(/^#/, ''))
    if (!slug) return
    const match = posts.find((post) => post.slug === slug)
    if (match) setSelectedPost(match)
  }, [posts])

  const bannerImage = useMemo(() => {
    if (blogBanner?.image) return blogBanner.image
    const preferred = ['Suits', 'Bangles', 'Heels', 'Handbags']
    for (const name of preferred) {
      const img = imageForArticle(catList, name)
      if (img) return img
    }
    return DEFAULT_OG_IMAGE
  }, [catList, blogBanner])

  const filteredPosts = activeCategory === 'All'
    ? posts
    : posts.filter((post) => post.category === activeCategory)
  const featuredPost = filteredPosts.find((post) => post.featured) || filteredPosts[0] || null
  const remainingPosts = filteredPosts.filter((post) => post.slug !== featuredPost?.slug)

  const seoDescription =
    'Style notes, styling guides and inspiration from HR’s Hub — heels, bangles, handbags, suits, jewelry and makeup curated for the modern Pakistani woman.'
  const seoSchemas = [
    breadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Journal', path: '/blog' },
    ]),
    {
      '@context': 'https://schema.org',
      '@type': 'Blog',
      name: 'The HR’s Hub Journal',
      description: seoDescription,
      url: absoluteUrl('/blog'),
      isPartOf: websiteRef,
      blogPost: posts.map((post) => ({
        '@type': 'BlogPosting',
        headline: post.title,
        description: post.excerpt,
        datePublished: post.published,
        articleSection: post.category,
        url: `${SITE_URL}/blog#${post.slug}`,
        author: { '@type': 'Organization', name: 'HR’s Hub' },
      })),
    },
  ]

  return (
    <div className="pb-16 lg:pb-24">
      <Seo
        title="Style Journal – Fashion Guides & Inspiration | HR’s Hub"
        description={seoDescription}
        path="/blog"
        image={bannerImage}
        schemas={seoSchemas}
      />

      <PageBanner
        eyebrow="Blog & Inspiration"
        icon={HiOutlineBookOpen}
        title={blogBanner?.title || 'The HR’s Hub Journal'}
        subtitle={blogBanner?.subtitle || 'Styling notes, seasonal guides and little luxuries — written to help you wear every piece with confidence.'}
        image={bannerImage}
        imageAlt="HR’s Hub style journal"
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Journal' }]}
      >
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/65">
          <span className="inline-flex items-center gap-1.5"><HiOutlineSparkles size={13} className="text-luxury-gold" /> {posts.length} stories</span>
          <span className="inline-flex items-center gap-1.5"><HiOutlineTag size={13} className="text-luxury-gold" /> {postCategories.length} category edits</span>
        </div>
      </PageBanner>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        {/* Category chips */}
        <div className="mb-9 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="section-eyebrow"><HiOutlineSparkles size={14} /> Browse the journal</span>
            <h2 className="mt-2 font-serif text-2xl font-semibold text-ink sm:text-3xl">Read by category</h2>
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter journal articles by category">
            {['All', ...postCategories].map((category) => {
              const active = activeCategory === category
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  aria-pressed={active}
                  className={`rounded-full border px-4 py-2 text-[11px] font-bold uppercase tracking-[0.12em] transition-all ${
                    active
                      ? 'border-primary-600 bg-primary-600 text-white shadow-glow'
                      : 'border-line bg-surface text-ink-soft hover:border-primary-200 hover:text-primary-600 dark:hover:text-primary-300'
                  }`}
                >
                  {category}
                </button>
              )
            })}
          </div>
        </div>

        {filteredPosts.length === 0 ? (
          <div className="card flex flex-col items-center px-6 py-16 text-center">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-primary-50 text-primary-500 dark:bg-primary-950/50 dark:text-primary-300">
              <HiOutlineBookOpen size={28} />
            </span>
            <h3 className="mt-5 font-serif text-2xl font-semibold text-ink">Fresh stories coming soon</h3>
            <p className="mt-2 max-w-md text-sm text-ink-soft">
              We’re preparing new notes for this category. Meanwhile, explore the collection.
            </p>
            <button type="button" onClick={() => setActiveCategory('All')} className="btn-soft mt-5">
              View all stories
            </button>
          </div>
        ) : (
          <>
            {/* Featured story */}
            {featuredPost && (
              <motion.article
                key={featuredPost.slug}
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                className="group mb-10 grid overflow-hidden rounded-[2rem] border border-line bg-surface shadow-soft transition-shadow duration-500 hover:shadow-card lg:grid-cols-2"
              >
                <button
                  type="button"
                  onClick={() => setSelectedPost(featuredPost)}
                  className="relative block min-h-[260px] overflow-hidden text-left sm:min-h-[340px] lg:min-h-[420px]"
                  aria-label={`Read ${featuredPost.title}`}
                >
                  <ArticleArtwork post={featuredPost} catList={catList} className="absolute inset-0 h-full w-full" large />
                  <span className="absolute left-5 top-5 z-10 inline-flex items-center gap-1.5 rounded-full bg-luxury-gold px-3 py-1 text-[9.5px] font-bold uppercase tracking-[0.16em] text-luxury-dark shadow-soft">
                    <HiOutlineSparkles size={12} /> Featured story
                  </span>
                </button>

                <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-12">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-primary-600 dark:text-primary-400">
                    <span>{featuredPost.category}</span>
                    <span className="text-line">•</span>
                    <span className="font-semibold text-ink-faint">{featuredPost.date}</span>
                    <span className="text-line">•</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-ink-faint">
                      <HiOutlineClock size={13} /> {featuredPost.readTime}
                    </span>
                  </div>
                  <h3 className="mt-3 font-serif text-3xl font-semibold leading-tight text-ink sm:text-4xl">
                    {featuredPost.title}
                  </h3>
                  <p className="mt-4 text-sm leading-relaxed text-ink-soft sm:text-[15px]">
                    {featuredPost.excerpt}
                  </p>
                  <div className="mt-7">
                    <button
                      type="button"
                      onClick={() => setSelectedPost(featuredPost)}
                      className="btn-primary group/btn !px-7 !py-3.5"
                    >
                      Read the story
                      <HiOutlineArrowRight size={16} className="transition-transform duration-300 group-hover/btn:translate-x-1" />
                    </button>
                  </div>
                </div>
              </motion.article>
            )}

            {/* Remaining stories */}
            {remainingPosts.length > 0 && (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {remainingPosts.map((post, index) => (
                  <motion.article
                    key={post.slug}
                    variants={fadeUp}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.15 }}
                    custom={index}
                    className="group flex flex-col overflow-hidden rounded-[1.75rem] border border-line bg-surface shadow-soft transition-all duration-500 hover:-translate-y-1.5 hover:shadow-card"
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedPost(post)}
                      className="relative block aspect-[16/10] w-full overflow-hidden text-left"
                      aria-label={`Read ${post.title}`}
                    >
                      <ArticleArtwork post={post} catList={catList} className="h-full w-full" />
                      <span className="absolute left-4 top-4 z-10 rounded-full border border-white/20 bg-[#1C1917]/55 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-white backdrop-blur-md">
                        {post.category}
                      </span>
                    </button>
                    <div className="flex flex-1 flex-col p-6">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-bold uppercase tracking-[0.14em] text-ink-faint">
                        <span>{post.date}</span>
                        <span className="text-line">•</span>
                        <span className="inline-flex items-center gap-1"><HiOutlineClock size={12} /> {post.readTime}</span>
                      </div>
                      <h3 className="mt-2.5 font-serif text-[1.4rem] font-semibold leading-snug text-ink transition-colors group-hover:text-primary-600 dark:group-hover:text-primary-300">
                        {post.title}
                      </h3>
                      <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-soft">
                        {post.excerpt}
                      </p>
                      <button
                        type="button"
                        onClick={() => setSelectedPost(post)}
                        className="mt-5 inline-flex w-fit items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-primary-600 transition-all hover:gap-2.5 dark:text-primary-400"
                      >
                        Read article <HiOutlineArrowRight size={15} />
                      </button>
                    </div>
                  </motion.article>
                ))}
              </div>
            )}
          </>
        )}

        {/* Bottom CTA */}
        <div className="mt-14 overflow-hidden rounded-[2rem] border border-line bg-alt">
          <div className="flex flex-col items-start justify-between gap-5 px-6 py-8 sm:px-9 sm:py-10 md:flex-row md:items-center">
            <div className="max-w-xl">
              <span className="section-eyebrow"><HiOutlineSparkles size={14} /> From reading to wearing</span>
              <h3 className="mt-2 font-serif text-2xl font-semibold text-ink sm:text-3xl">
                Found a style you love? Explore the collection.
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                Every piece in our journal is curated from the HR’s Hub catalogue — delivered nationwide with flat PKR 300 shipping.
              </p>
            </div>
            <Link to="/shop" className="btn-primary shrink-0 !px-7 !py-3.5">
              Shop the Collection <HiOutlineArrowRight size={16} />
            </Link>
          </div>
        </div>
      </div>

      {selectedPost && (
        <ArticleReader post={selectedPost} catList={catList} onClose={() => setSelectedPost(null)} />
      )}
    </div>
  )
}
