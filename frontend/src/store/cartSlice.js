import { createSlice } from '@reduxjs/toolkit'

// Bump when the persisted cart shape changes. Older carts did not store stock
// limits, so clearing them once prevents stale unlimited quantities.
const CART_VERSION = 3

const EMPTY_CART = { items: [], total: 0, itemCount: 0 }

export const getProductStock = (product) => {
  if (!product) return null
  const raw = product.stock_count
  if (raw === undefined || raw === null || raw === '') return null
  const stock = Number(raw)
  if (!Number.isFinite(stock)) return null
  return Math.max(0, Math.floor(stock))
}

export const getProductQuantityInCart = (items, productId) => (
  (items || []).reduce((sum, item) => (
    item.product === productId ? sum + Number(item.quantity || 0) : sum
  ), 0)
)

const loadCart = () => {
  try {
    const raw = localStorage.getItem('cart')
    const data = raw ? JSON.parse(raw) : {}
    if (data._version !== CART_VERSION || !Array.isArray(data.items)) {
      localStorage.removeItem('cart')
      return { ...EMPTY_CART }
    }
    return { ...EMPTY_CART, ...data }
  } catch { return { ...EMPTY_CART } }
}

const saveCart = (state) => {
  const { items, total, itemCount } = state
  localStorage.setItem('cart', JSON.stringify({ _version: CART_VERSION, items, total, itemCount }))
}

const recalc = (state) => {
  state.itemCount = state.items.reduce((s, i) => s + i.quantity, 0)
  state.total = Math.round(state.items.reduce((s, i) => s + (i.discountPrice || i.price) * i.quantity, 0) * 100) / 100
  saveCart(state)
}

const normalizeQuantity = (value) => {
  const n = Math.floor(Number(value) || 0)
  return Number.isFinite(n) ? n : 0
}

const cartSlice = createSlice({
  name: 'cart',
  initialState: loadCart(),
  reducers: {
    addToCart(state, action) {
      const { product, size, color, quantity = 1 } = action.payload
      if (!product) return
      const key = `${product.id}-${size || ''}-${color || ''}`
      const stock = getProductStock(product)
      const alreadyInCart = getProductQuantityInCart(state.items, product.id)
      let addQuantity = Math.max(1, normalizeQuantity(quantity) || 1)

      if (stock !== null) {
        const remaining = Math.max(0, stock - alreadyInCart)
        addQuantity = Math.min(addQuantity, remaining)
        if (addQuantity <= 0) return
      }

      const existing = state.items.find((i) => i.cartKey === key)
      if (existing) {
        existing.quantity += addQuantity
        existing.stock = stock
      } else {
        const primaryImg = product.images?.[0]?.image || product.primary_image || ''
        state.items.push({
          cartKey: key, product: product.id, name: product.name, slug: product.slug,
          image: primaryImg, price: parseFloat(product.price),
          discountPrice: product.discount_price ? parseFloat(product.discount_price) : null,
          size: size || '', color: color || '', quantity: addQuantity, stock,
        })
      }
      // Refresh the stock limit on every line for this product.
      state.items.forEach((item) => {
        if (item.product === product.id) item.stock = stock
      })
      recalc(state)
    },
    removeFromCart(state, action) {
      state.items = state.items.filter((i) => i.cartKey !== action.payload)
      recalc(state)
    },
    updateQuantity(state, action) {
      const { cartKey, quantity } = action.payload
      const item = state.items.find((i) => i.cartKey === cartKey)
      if (!item) return
      let nextQuantity = normalizeQuantity(quantity)
      if (nextQuantity <= 0) {
        state.items = state.items.filter((i) => i.cartKey !== cartKey)
        recalc(state)
        return
      }
      const stock = item.stock === null || item.stock === undefined ? null : Math.max(0, Math.floor(Number(item.stock)))
      if (stock !== null) {
        const otherQuantity = state.items.reduce((sum, i) => (
          i.product === item.product && i.cartKey !== cartKey ? sum + i.quantity : sum
        ), 0)
        nextQuantity = Math.min(nextQuantity, Math.max(0, stock - otherQuantity))
        if (nextQuantity <= 0) {
          state.items = state.items.filter((i) => i.cartKey !== cartKey)
          recalc(state)
          return
        }
      }
      item.quantity = nextQuantity
      recalc(state)
    },
    clearCart(state) {
      state.items = []
      state.total = 0
      state.itemCount = 0
      saveCart(state)
    },
  },
})

export const { addToCart, removeFromCart, updateQuantity, clearCart } = cartSlice.actions
export default cartSlice.reducer
