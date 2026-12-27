/**
 * Generates public/sitemap.xml from the live product catalogue.
 * Runs automatically before `npm run build`; if the API is unreachable the
 * previously generated/committed sitemap is kept so deployments never fail.
 */
import { writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const SITE_URL = 'https://randhawas-store.vercel.app'
const API_BASE = (process.env.SEO_API_BASE || 'https://haider67.pythonanywhere.com').replace(/\/$/, '')
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const OUT_FILE = path.resolve(__dirname, '..', 'public', 'sitemap.xml')

const escapeXml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')

const absoluteImage = (url) => {
  if (!url) return null
  if (/^https?:\/\//i.test(url)) return url
  return `${SITE_URL}${url.startsWith('/') ? '' : '/'}${url}`
}

async function fetchJson(url) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 15000)
  try {
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return await res.json()
  } finally {
    clearTimeout(timer)
  }
}

async function fetchAllProducts() {
  let url = `${API_BASE}/api/products/`
  const products = []
  const seen = new Set()
  while (url && !seen.has(url) && products.length < 5000) {
    seen.add(url)
    const data = await fetchJson(url)
    const pageItems = Array.isArray(data) ? data : data.results || []
    products.push(...pageItems)
    url = data.next || null
  }
  return products
}

async function main() {
  const today = new Date().toISOString().slice(0, 10)
  const [products, categoriesData] = await Promise.all([
    fetchAllProducts(),
    fetchJson(`${API_BASE}/api/products/categories/`),
  ])
  const categories = Array.isArray(categoriesData) ? categoriesData : categoriesData.results || []

  const urls = []
  urls.push({ loc: `${SITE_URL}/`, lastmod: today, changefreq: 'daily', priority: '1.0' })
  urls.push({ loc: `${SITE_URL}/shop`, lastmod: today, changefreq: 'daily', priority: '0.9' })
  urls.push({ loc: `${SITE_URL}/about`, lastmod: today, changefreq: 'monthly', priority: '0.6' })
  urls.push({ loc: `${SITE_URL}/journey`, lastmod: today, changefreq: 'monthly', priority: '0.6' })
  urls.push({ loc: `${SITE_URL}/blog`, lastmod: today, changefreq: 'weekly', priority: '0.7' })

  const seenCats = new Set()
  for (const parent of categories) {
    if (parent.is_active === false) continue
    if ((parent.product_count || 0) > 0 && !seenCats.has(`p-${parent.id}`)) {
      seenCats.add(`p-${parent.id}`)
      urls.push({
        loc: `${SITE_URL}/shop?category__parent=${parent.id}`,
        lastmod: today,
        changefreq: 'weekly',
        priority: '0.7',
      })
    }
    for (const child of parent.children || []) {
      if (child.is_active === false || (child.product_count || 0) <= 0) continue
      if (seenCats.has(`c-${child.id}`)) continue
      seenCats.add(`c-${child.id}`)
      urls.push({
        loc: `${SITE_URL}/shop?category=${child.id}`,
        lastmod: today,
        changefreq: 'weekly',
        priority: '0.6',
      })
    }
  }

  for (const product of products) {
    if (!product?.slug || product.is_active === false) continue
    const lastmod = product.updated_at || product.created_at
      ? String(product.updated_at || product.created_at).slice(0, 10)
      : today
    const image = absoluteImage(product.primary_image)
    urls.push({
      loc: `${SITE_URL}/shop/${encodeURIComponent(product.slug)}`,
      lastmod,
      changefreq: 'weekly',
      priority: '0.8',
      images: image ? [{ loc: image, title: product.name }] : [],
    })
  }

  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
  ]
  for (const entry of urls) {
    lines.push('  <url>')
    lines.push(`    <loc>${escapeXml(entry.loc)}</loc>`)
    lines.push(`    <lastmod>${escapeXml(entry.lastmod)}</lastmod>`)
    lines.push(`    <changefreq>${entry.changefreq}</changefreq>`)
    lines.push(`    <priority>${entry.priority}</priority>`)
    for (const img of entry.images || []) {
      lines.push('    <image:image>')
      lines.push(`      <image:loc>${escapeXml(img.loc)}</image:loc>`)
      if (img.title) lines.push(`      <image:title>${escapeXml(img.title)}</image:title>`)
      lines.push('    </image:image>')
    }
    lines.push('  </url>')
  }
  lines.push('</urlset>')
  lines.push('')

  await writeFile(OUT_FILE, lines.join('\n'), 'utf8')
  console.log(`[sitemap] wrote ${urls.length} URLs to ${OUT_FILE}`)
}

main().catch((error) => {
  console.warn(`[sitemap] skipped generating sitemap (${error.message}); keeping existing file`)
})
