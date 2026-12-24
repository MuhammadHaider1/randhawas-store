import { Helmet } from 'react-helmet-async'
import {
  SITE_NAME,
  SITE_LOCALE,
  DEFAULT_OG_IMAGE,
  absoluteUrl,
  jsonLd,
} from '../../utils/seo'

/**
 * Per-page SEO tags.
 * `path` should be the canonical path (including relevant query string for
 * indexable category/canonical pages). Omit `path` for private/noindex pages.
 */
export default function Seo({
  title,
  description,
  path,
  image,
  type = 'website',
  robots = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
  schemas = [],
  article,
}) {
  const canonical = path ? absoluteUrl(path) : null
  const ogImage = image ? absoluteUrl(image) : DEFAULT_OG_IMAGE
  const list = (Array.isArray(schemas) ? schemas : [schemas]).filter(Boolean)

  return (
    <Helmet>
      {title ? <title>{title}</title> : null}
      {description ? <meta name="description" content={description} /> : null}
      <meta name="robots" content={robots} />
      <meta name="googlebot" content={robots} />
      {canonical ? <link rel="canonical" href={canonical} /> : null}

      {title ? <meta property="og:title" content={title} /> : null}
      {description ? <meta property="og:description" content={description} /> : null}
      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:locale" content={SITE_LOCALE} />
      {canonical ? <meta property="og:url" content={canonical} /> : null}
      <meta property="og:image" content={ogImage} />
      <meta property="og:image:alt" content={title || SITE_NAME} />
      {ogImage === DEFAULT_OG_IMAGE ? <meta property="og:image:width" content="1200" /> : null}
      {ogImage === DEFAULT_OG_IMAGE ? <meta property="og:image:height" content="630" /> : null}

      <meta name="twitter:card" content="summary_large_image" />
      {title ? <meta name="twitter:title" content={title} /> : null}
      {description ? <meta name="twitter:description" content={description} /> : null}
      {canonical ? <meta name="twitter:url" content={canonical} /> : null}
      <meta name="twitter:image" content={ogImage} />

      {article ? <meta property="article:published_time" content={article.publishedTime} /> : null}
      {article?.modifiedTime ? <meta property="article:modified_time" content={article.modifiedTime} /> : null}

      {list.map((schema, index) => (
        <script key={index} type="application/ld+json">{jsonLd(schema)}</script>
      ))}
    </Helmet>
  )
}
