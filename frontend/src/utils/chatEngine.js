import api from './api'

const pk = (n) => `PKR ${Number(n || 0).toLocaleString('en-PK', { maximumFractionDigits: 2 })}`
const norm = (s = '') => String(s).toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9\s-]/g, ' ').replace(/\s+/g, ' ').trim()

/* ----------------------------- data helpers ----------------------------- */

let catalogCache = null
let catalogPromise = null

async function getCatalog(force = false) {
  if (catalogCache && !force) return catalogCache
  if (!catalogPromise) {
    catalogPromise = api.get('/products/', { params: { ordering: '-created_at' } })
      .then(({ data }) => {
        catalogCache = data.results || data || []
        return catalogCache
      })
      .finally(() => { catalogPromise = null })
  }
  return catalogPromise
}

let categoriesCache = null
async function getCategories() {
  if (categoriesCache) return categoriesCache
  try {
    const { data } = await api.get('/products/categories/')
    categoriesCache = data.results || data || []
  } catch {
    categoriesCache = []
  }
  return categoriesCache
}

async function fetchPaymentAccounts() {
  try {
    const { data } = await api.get('/orders/payment-accounts/')
    return data
  } catch {
    return null
  }
}

async function trackOrder(orderId) {
  const { data } = await api.get(`/orders/track/${encodeURIComponent(orderId)}/`)
  return data
}

/* ----------------------------- intent helpers ----------------------------- */

const GREETINGS = /^(hi+|hello+|hey+|salam|salaam|assalam ?o ?alaikum|assalamualaikum|aoa|hola|good (morning|afternoon|evening))( there| aria| buddy| friend)?$/
const THANKS = /^(thanks|thank you|thankyou|shukriya|thx|jazak ?allah|ok thanks|okay thanks|great thanks)( so much| a lot| dear| aria)?$/
const CHOOSE = /\b(help me (choose|decide|pick)|what should i (buy|get)|recommend something|suggest something|i (dont|dont) know what|not sure what|where (do|should) i start)\b/
const TRACK = /\b(track|tracking|order status|where is my order|where's my order|my order|order id|shipment status|delivered)\b/i
const ORDER_ID = /\b(RH-[A-Z0-9]{4,})\b/i
const SHIPPING = /\b(ship|shipping|delivery|deliver|deliveries|how long|when will|arrive|courier|postage)\b/i
const PAYMENT = /\b(pay|payment|payments|advance|easypaisa|easy ?paisa|jazzcash|jazz ?cash|nayapay|naya ?pay|bank|bank transfer|receipt|account number|iban|cod|cash on delivery|installment)\b/i
const CONTACT = /\b(contact|whatsapp|call|phone|email|human|agent|support|talk to someone|complain|complaint)\b/i
const RETURNS = /\b(return|returns|exchange|refund|damaged|wrong item|broken|defect)\b/i
const CART_HELP = /\b(cart|checkout|how (do|can) i (order|buy|place)|how to (order|buy)|place an order|ordering process|steps to order|buy)\b/i
const SALE = /\b(sale|discount|discounts|offer|offers|deal|deals|featured|best ?sell\w*|popular|new arrivals?|new in|latest|trending|recommend)\b/i
const BUDGET = /\b(under|below|less than|max|budget|cheap|affordable|within|upto|up to)\b/i
const SIZE_HELP = /\b(size|sizes|fit|fitting|measurement|measurements|true to size)\b/i
const CATALOG_HELP = /\b(categories|category|what do you (sell|have)|what products|your collection|collections|browse)\b/i

const STOP_WORDS = new Set([
  'i', 'me', 'my', 'we', 'you', 'your', 'show', 'me', 'some', 'any', 'the', 'a', 'an', 'for', 'to', 'of',
  'and', 'or', 'with', 'please', 'pls', 'plz', 'can', 'could', 'would', 'do', 'does', 'did', 'is', 'are', 'am',
  'have', 'has', 'want', 'need', 'looking', 'look', 'find', 'search', 'get', 'see', 'like', 'love', 'best',
  'good', 'nice', 'pretty', 'beautiful', 'something', 'anything', 'recommend', 'suggest', 'suggestion', 'buy',
  'purchase', 'order', 'price', 'cost', 'how', 'much', 'what', 'whats', 'which', 'about', 'tell', 'more', 'product',
  'products', 'item', 'items', 'store', 'shop', 'online', 'available', 'availability', 'in', 'on', 'at', 'from',
  'today', 'now', 'hi', 'hello', 'hey', 'there', 'hey', 'ok', 'okay', 'yes', 'no', 'do', 'u', 'r', 'ur', 'new',
  'collection', 'style', 'stylish', 'women', 'woman', 'ladies', 'girls', 'female', 'pk', 'pakistan', 'pkr', 'rs',
  'sell', 'selling', 'carry', 'stock', 'sell', 'help', 'choose', 'decide', 'pick', 'start', 'where', 'should',
])

// Singular names & related terms used to match the live catalog.
const SYNONYMS = {
  heel: ['heel', 'heels', 'kitten', 'stiletto', 'pump', 'pumps', 'footwear', 'shoe', 'shoes'],
  heels: ['heel', 'heels', 'kitten', 'stiletto', 'pump', 'pumps', 'footwear', 'shoe', 'shoes'],
  shoe: ['heel', 'shoes', 'footwear'],
  shoes: ['heel', 'shoes', 'footwear'],
  bangle: ['bangle', 'bangles', 'chooda', 'chuda', 'karas', 'kara', 'bracelet', 'bridal'],
  bangles: ['bangle', 'bangles', 'chooda', 'chuda', 'karas', 'kara', 'bracelet', 'bridal'],
  jewelry: ['bangle', 'bangles', 'jewellery', 'jewelry', 'karas', 'chooda'],
  jewellery: ['bangle', 'bangles', 'jewellery', 'jewelry', 'karas', 'chooda'],
  hijab: ['hijab', 'hajab', 'scarf', 'scarves', 'dupatta', 'dupattas', 'georgette'],
  hijabs: ['hijab', 'hajab', 'scarf', 'scarves', 'dupatta', 'dupattas', 'georgette'],
  scarf: ['scarf', 'scarves', 'hijab', 'dupatta'],
  scarves: ['scarf', 'scarves', 'hijab', 'dupatta'],
  makeup: ['lip', 'gloss', 'makeup', 'face wash', 'skincare', 'beauty', 'glow'],
  makeover: ['lip', 'gloss', 'makeup', 'face wash', 'skincare'],
  beauty: ['lip', 'gloss', 'face wash', 'skincare', 'beauty', 'glow', 'deodorant'],
  skincare: ['face wash', 'skincare', 'glow', 'beauty'],
  skin: ['face wash', 'skincare', 'glow'],
  lipstick: ['lip', 'gloss'],
  lips: ['lip', 'gloss'],
  lip: ['lip', 'gloss'],
  gloss: ['gloss', 'lip'],
  perfume: ['perfume', 'deodorant', 'fragrance', 'body care', 'roll-on', 'roll on'],
  perfumes: ['perfume', 'deodorant', 'fragrance', 'body care', 'roll-on', 'roll on'],
  fragrance: ['perfume', 'deodorant', 'fragrance', 'body care'],
  deodorant: ['deodorant', 'body care', 'roll-on', 'roll on'],
  accessories: ['bangle', 'hijab', 'scarf', 'dupatta', 'accessories'],
  accessory: ['bangle', 'hijab', 'scarf', 'dupatta'],
  suit: ['suit', 'suits', 'shalwar', 'kameez', 'kurta', 'festive'],
  suits: ['suit', 'suits', 'shalwar', 'kameez', 'kurta', 'festive'],
  bag: ['bag', 'bags', 'handbag', 'clutch', 'tote'],
  bags: ['bag', 'bags', 'handbag', 'clutch', 'tote'],
  handbag: ['bag', 'handbag', 'clutch', 'tote'],
  handbags: ['bag', 'handbag', 'clutch', 'tote'],
}

const singular = (w) => (w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w)

function scoreProduct(product, tokens) {
  const name = norm(product.name)
  const category = norm(product.category_name)
  const haystack = `${name} ${category}`
  let score = 0
  for (const raw of tokens) {
    const token = singular(raw)
    const variants = new Set([raw, token, ...(SYNONYMS[raw] || []), ...(SYNONYMS[token] || [])])
    for (const term of variants) {
      if (term.length < 2) continue
      if (name.includes(term)) score += 3
      else if (category.includes(term)) score += 2
      else if (haystack.includes(term)) score += 1
    }
  }
  return score
}

function extractTokens(text) {
  return norm(text)
    .split(' ')
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w) && !/^\d+$/.test(w))
}

function productCard(p) {
  return {
    id: p.id, name: p.name, slug: p.slug, price: p.price, discount_price: p.discount_price,
    has_discount: p.has_discount, discount_percent: p.discount_percent, primary_image: p.primary_image,
    category_name: p.category_name, is_coming_soon: p.is_coming_soon, is_in_stock: p.is_in_stock,
  }
}

const DEFAULT_CHIPS = ['✨ Featured picks', 'What’s on sale?', 'Track my order', 'Shipping & payment', 'Help me choose']

const CHIP_ACTIONS = {
  featured: "✨ What's featured?",
  sale: "What's on sale?",
  track: 'Track my order',
  ship: 'Shipping & payment',
  choose: 'Help me choose',
  budget: 'What’s under PKR 2000?',
  heels: 'Show me heels',
  bangles: 'Show me bangles',
  hijab: 'Show me hijabs',
  makeup: 'Show me makeup',
  perfumes: 'Show me perfumes',
}

/* ----------------------------- response builder ----------------------------- */

/**
 * Generates an assistant reply from the live store data.
 * @returns {Promise<{text: string, products?: object[], quickReplies?: string[], link?: {label: string, to: string}}>}
 */
export async function respondToMessage(rawInput) {
  const input = String(rawInput || '').trim()
  const text = norm(input)

  if (!input) {
    return { text: 'Ask me anything about our collection, shipping, payments, or your order!', quickReplies: DEFAULT_CHIPS }
  }

  /* ---- 1. Order tracking with an order ID ---- */
  const idMatch = input.match(ORDER_ID)
  if (idMatch) {
    const orderId = idMatch[1].toUpperCase()
    try {
      const order = await trackOrder(orderId)
      const statusLabels = { pending: 'Pending', confirmed: 'Confirmed', shipped: 'Shipped', delivered: 'Delivered', cancelled: 'Cancelled' }
      const items = (order.items || []).map((i) => `• ${i.product_name} × ${i.quantity}`).join('\n')
      return {
        text: `I found order ${order.order_id} 📦\n\nStatus: ${statusLabels[order.status] || order.status}\n${items ? `Items:\n${items}\n` : ''}Total: ${pk(order.total)}`,
        link: { label: 'Open full tracking page', to: '/order-tracking' },
        quickReplies: ['Shipping & payment', 'Contact support'],
      }
    } catch {
      return {
        text: `I couldn’t find an order with ID ${orderId} 😕\nPlease double-check the ID from your confirmation (it looks like RH-XXXXXXXX).`,
        link: { label: 'Try the tracking page', to: '/order-tracking' },
        quickReplies: ['Track my order', 'Contact support'],
      }
    }
  }

  /* ---- 2. Small talk ---- */
  if (GREETINGS.test(text)) {
    return {
      text: 'Hello and welcome to HR’s Hub! 🌸 I’m Aria, your personal shopping assistant. I can help you discover products, check shipping or payment details, and track your order.',
      quickReplies: DEFAULT_CHIPS,
    }
  }
  if (THANKS.test(text)) {
    return {
      text: 'You’re very welcome! 💕 If you need anything else — styling ideas, product info, or order help — I’m right here.',
      quickReplies: DEFAULT_CHIPS,
    }
  }
  if (CHOOSE.test(text)) {
    return {
      text: 'I’d love to help you find something special! 💫 Tell me a little about what you have in mind — or pick one to get started:',
      quickReplies: ['Show me heels', 'Show me bangles', 'Show me hijabs', 'What’s under PKR 2000?', '✨ Featured picks'],
    }
  }

  /* ---- 3. Order tracking intent without ID ---- */
  if (TRACK.test(text) && !/track order page|tracking page/.test(text)) {
    return {
      text: 'I can check your order status right away! 📦\nPlease share your Order ID (for example: RH-ABC12345). You can find it on your order confirmation.',
      link: { label: 'Or open the tracking page', to: '/order-tracking' },
      quickReplies: ['Shipping & payment', 'Contact support'],
    }
  }

  /* ---- 4. Contact / human support ---- */
  if (CONTACT.test(text)) {
    return {
      text: 'We’re happy to help! 💬\n\nWhatsApp / Call: +92 341 6275384\nEmail: hirarandhawa660@gmail.com\n\nOur team usually replies as soon as possible.',
      link: { label: 'Chat on WhatsApp', to: 'https://wa.me/923416275384', external: true },
      quickReplies: ['Track my order', 'Shipping & payment', 'Returns & exchange'],
    }
  }

  /* ---- 5. Returns / exchanges ---- */
  if (RETURNS.test(text)) {
    return {
      text: 'I’m sorry to hear something isn’t right with your order. 🤍\nFor returns, exchanges, or damaged items, please contact our team directly on WhatsApp at +92 341 6275384 or email hirarandhawa660@gmail.com with your Order ID and a photo — we’ll sort it out with you personally.',
      link: { label: 'Message us on WhatsApp', to: 'https://wa.me/923416275384', external: true },
      quickReplies: ['Track my order', 'Contact support'],
    }
  }

  /* ---- 6. Payment details ---- */
  if (PAYMENT.test(text)) {
    const accounts = await fetchPaymentAccounts()
    const ep = accounts?.easypaisa
    const bank = accounts?.bank
    const lines = [
      'Here’s how payment works at HR’s Hub: 💳',
      '',
      '• Pay 50% advance to confirm your order',
      '• Pay the remaining 50% on delivery',
      '• Flat PKR 300 shipping nationwide',
      '• Upload your payment receipt screenshot at checkout',
      '',
      'Advance accounts:',
    ]
    if (ep) lines.push(`• EasyPaisa / JazzCash / NayaPay: ${ep.number} (${ep.holder})`)
    else lines.push('• EasyPaisa / JazzCash / NayaPay: 03257163224 (Muhammed Haider)')
    if (bank) {
      lines.push(`• Bank Transfer: ${bank.bank_name} — ${bank.account_number} (${bank.account_title})`)
      if (bank.iban) lines.push(`• IBAN: ${bank.iban}`)
    }
    lines.push('', 'Once your receipt is verified, we prepare your order for dispatch.')
    return {
      text: lines.join('\n'),
      link: { label: 'Go to checkout', to: '/checkout' },
      quickReplies: ['Shipping info', 'Track my order', 'How do I order?'],
    }
  }

  /* ---- 7. Shipping ---- */
  if (SHIPPING.test(text)) {
    return {
      text: 'Delivery details 🚚\n\n• Flat PKR 300 shipping on all orders across Pakistan\n• 50% advance payment confirms your order, remaining 50% is paid on delivery\n• Orders are dispatched once your payment receipt is verified\n\nYou can track your order anytime with your Order ID.',
      link: { label: 'Track an order', to: '/order-tracking' },
      quickReplies: ['Payment methods', 'How do I order?', 'Contact support'],
    }
  }

  /* ---- 8. How to order / cart / checkout ---- */
  if (CART_HELP.test(text) || /(how.*(order|buy)|place.*order)/.test(text)) {
    return {
      text: 'Placing an order is easy! 🛍️\n\n1. Browse our collection and add your favourites to the bag\n2. Open the bag and select “Proceed to Checkout”\n3. Fill in your contact & shipping details\n4. Send the 50% advance and upload your payment receipt\n5. Place your order — we verify payment and dispatch\n\nWant me to recommend something to get started?',
      link: { label: 'Start shopping', to: '/shop' },
      quickReplies: ['✨ Featured picks', 'What’s under PKR 2000?', 'Payment methods'],
    }
  }

  /* ---- 9. Size / fit help ---- */
  if (SIZE_HELP.test(text)) {
    return {
      text: 'Sizing tip 📏\n\nEach product page lists the available sizes, colours, heel height and material details. If you’re between sizes or unsure about a fit, message us on WhatsApp at +92 341 6275384 and we’ll gladly guide you before you order.',
      link: { label: 'Message us on WhatsApp', to: 'https://wa.me/923416275384', external: true },
      quickReplies: ['Show me heels', 'Show me bangles', 'Shipping & payment'],
    }
  }

  /* ---- 10. Sale / featured / new arrivals ---- */
  if (SALE.test(text)) {
    const catalog = await getCatalog(true)
    const wantsSale = /sale|discount|offer|deal/.test(text)
    const wantsNew = /new|latest|arrival|trending/.test(text)
    if (wantsSale) {
      const onSale = catalog.filter((p) => p.has_discount).sort((a, b) => (b.discount_percent || 0) - (a.discount_percent || 0))
      if (onSale.length > 0) {
        return {
          text: `Yes! These pieces are currently on sale — save up to ${Math.max(...onSale.map((p) => p.discount_percent || 0))}%: 🏷️`,
          products: onSale.slice(0, 4).map(productCard),
          link: { label: 'See all products', to: '/shop' },
          quickReplies: ['✨ Featured picks', 'What’s under PKR 2000?', 'Payment methods'],
        }
      }
      const featured = catalog.filter((p) => p.is_featured)
      return {
        text: 'There are no active discounts at this moment, but here are our most-loved featured pieces — they’re worth a look! ✨',
        products: (featured.length ? featured : catalog).slice(0, 4).map(productCard),
        link: { label: 'Browse the full collection', to: '/shop' },
        quickReplies: ['What’s under PKR 2000?', 'Show me bangles', 'Shipping & payment'],
      }
    }
    if (wantsNew) {
      const fresh = [...catalog].sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))
      return {
        text: 'Here are the newest additions to HR’s Hub 🆕',
        products: fresh.slice(0, 4).map(productCard),
        link: { label: 'View all new arrivals', to: '/shop?ordering=-created_at' },
        quickReplies: ['✨ Featured picks', 'What’s under PKR 2000?', 'Show me heels'],
      }
    }
    const catalogFresh = await getCatalog()
    const featured = catalogFresh.filter((p) => p.is_featured)
    return {
      text: 'Here are our featured picks — customer favourites handpicked for you ✨',
      products: (featured.length ? featured : catalogFresh).slice(0, 4).map(productCard),
      link: { label: 'See the full featured edit', to: '/shop?is_featured=true' },
      quickReplies: ['Show me bangles', 'What’s under PKR 2000?', 'Payment methods'],
    }
  }

  /* ---- 11. Budget queries ---- */
  if (BUDGET.test(text) || /\b\d{3,}\b/.test(text)) {
    const match = input.replace(/,/g, '').match(/(\d+(?:\.\d+)?)\s*(k)?\b/i)
    if (match) {
      let budget = parseFloat(match[1])
      if (/k\b/i.test(match[0])) budget *= 1000
      if (budget >= 100) {
        const catalog = await getCatalog()
        const priceOf = (p) => Number(p.discount_price || p.price)
        const interestTokens = extractTokens(text).filter((t) => !/^\d+$/.test(t) && t !== 'k')
        let pool = catalog
        if (interestTokens.length > 0) {
          const matched = catalog
            .map((p) => ({ p, score: scoreProduct(p, interestTokens) }))
            .filter((r) => r.score > 0)
            .sort((a, b) => b.score - a.score)
            .map((r) => r.p)
          if (matched.length > 0) pool = matched
        }
        const affordable = pool.filter((p) => priceOf(p) <= budget).sort((a, b) => priceOf(a) - priceOf(b))
        if (affordable.length > 0) {
          return {
            text: `Great news! Here’s what you can get for ${pk(budget)} or less 💸`,
            products: affordable.slice(0, 4).map(productCard),
            link: { label: 'Browse all products', to: '/shop' },
            quickReplies: ['✨ Featured picks', 'Show me bangles', 'Shipping & payment'],
          }
        }
        const cheapest = [...pool].sort((a, b) => priceOf(a) - priceOf(b))[0]
        return {
          text: `Right now I don’t see anything under ${pk(budget)}${interestTokens.length ? ' in that category' : ''}. ${cheapest ? `The closest match is ${cheapest.name} at ${pk(priceOf(cheapest))}.` : ''}`,
          products: cheapest ? [productCard(cheapest)] : undefined,
          quickReplies: ['✨ Featured picks', 'What’s on sale?', 'Payment methods'],
        }
      }
    } else if (/\b(cheap|affordable|budget|lowest price|best price|inexpensive)\b/.test(text)) {
      const catalog = await getCatalog()
      const priceOf = (p) => Number(p.discount_price || p.price)
      const cheapest = [...catalog].sort((a, b) => priceOf(a) - priceOf(b)).slice(0, 4)
      return {
        text: 'Here are our friendliest-on-the-pocket picks, sorted by price 💸',
        products: cheapest.map(productCard),
        link: { label: 'Browse all products', to: '/shop?ordering=price' },
        quickReplies: ['Show me bangles', 'What’s on sale?', '✨ Featured picks'],
      }
    }
  }

  /* ---- 12. Categories overview ---- */
  if (CATALOG_HELP.test(text)) {
    const [categories, catalog] = await Promise.all([getCategories(), getCatalog()])
    const names = categories.filter((c) => c.product_count > 0).map((c) => c.name)
    return {
      text: `We currently stock ${catalog.length} curated pieces across categories like:\n${names.length ? names.map((n) => `• ${n}`).join('\n') : '• Heels, Bangles, Hijabs, Makeup & more'}\n\nMore categories are opening soon. Tell me what you’re looking for and I’ll find it for you! 🔍`,
      link: { label: 'Browse all products', to: '/shop' },
      quickReplies: ['Show me heels', 'Show me bangles', 'Show me makeup', '✨ Featured picks'],
    }
  }

  /* ---- 13. Product discovery by keywords ---- */
  const tokens = extractTokens(text)
  if (tokens.length > 0) {
    const catalog = await getCatalog()
    const ranked = catalog
      .map((p) => ({ p, score: scoreProduct(p, tokens) }))
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score || Number(a.p.has_discount ? 1 : 0) - Number(b.p.has_discount ? 1 : 0))

    if (ranked.length > 0) {
      const top = ranked.slice(0, 4).map((r) => productCard(r.p))
      const label = tokens.slice(0, 3).join(' ')
      const categoryMatch = ranked[0].p.category_name
      return {
        text: `Lovely choice! Here are my top picks for “${label}” ✨\nYou can view details or add them straight to your bag.`,
        products: top,
        link: { label: `Explore more in ${categoryMatch}`, to: `/shop?search=${encodeURIComponent(tokens[0])}` },
        quickReplies: ['What’s under PKR 2000?', '✨ Featured picks', 'Shipping & payment'],
      }
    }

    // Fallback: ask the backend search directly (covers description text).
    try {
      const { data } = await api.get('/products/', { params: { search: tokens.join(' ') } })
      const results = data.results || data || []
      if (results.length > 0) {
        return {
          text: `Here’s what I found for “${tokens.join(' ')}” 🔍`,
          products: results.slice(0, 4).map(productCard),
          link: { label: 'See all results', to: `/shop?search=${encodeURIComponent(tokens.join(' '))}` },
          quickReplies: DEFAULT_CHIPS,
        }
      }
    } catch { /* ignore and fall through */ }

    return {
      text: `I couldn’t find a match for “${input}” right now 😕\nTry asking for heels, bangles, hijabs, makeup, or perfumes — or tell me your budget and I’ll suggest something.`,
      link: { label: 'Browse the full collection', to: '/shop' },
      quickReplies: DEFAULT_CHIPS,
    }
  }

  /* ---- 14. Fallback ---- */
  return {
    text: 'I’d love to help! 🌸 I can recommend products, share shipping & payment details, or track your order.\n\nTry one of these:',
    quickReplies: DEFAULT_CHIPS,
  }
}

export { CHIP_ACTIONS }
