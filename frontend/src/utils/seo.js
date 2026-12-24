export const SITE_URL = 'https://randhawas-store.vercel.app'
export const SITE_NAME = 'HR’s Hub'
export const SITE_LOCALE = 'en_PK'

export const DEFAULT_TITLE = 'HR’s Hub – Premium Women’s Fashion Pakistan | Heels, Bangles, Hijabs, Makeup'
export const DEFAULT_DESCRIPTION =
  'Shop premium women’s fashion in Pakistan – heels, handbags, suits, shalwar kameez, bangles, hijabs, jewelry, makeup & accessories. Flat PKR 300 delivery nationwide.'

export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.png`
export const LOGO_URL = `${SITE_URL}/logo.png`

/** Turn a relative site path or backend media path into an absolute URL. */
export function absoluteUrl(path = '') {
  if (!path) return SITE_URL
  if (/^https?:\/\//i.test(path)) return path
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`
}

/** Keep meta descriptions focused and inside the recommended snippet length. */
export function truncate(text = '', max = 158) {
  const clean = String(text).replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  return `${clean.slice(0, Math.max(0, max - 1)).trimEnd()}…`
}

/** Serialize JSON-LD safely so product text can never close the script tag. */
export function jsonLd(data) {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}

export const organizationRef = { '@id': `${SITE_URL}/#organization` }
export const websiteRef = { '@id': `${SITE_URL}/#website` }

export function breadcrumbSchema(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  }
}
