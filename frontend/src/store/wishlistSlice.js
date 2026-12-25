import { createSlice } from '@reduxjs/toolkit'

const STORAGE_KEY = 'hrs_wishlist'

const loadWishlist = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const data = raw ? JSON.parse(raw) : []
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}

const persist = (items) => {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)) } catch { /* ignore */ }
}

const snapshot = (product) => ({
  id: product.id,
  name: product.name,
  slug: product.slug,
  price: product.price,
  discount_price: product.discount_price ?? null,
  has_discount: !!product.has_discount,
  discount_percent: product.discount_percent || 0,
  primary_image: product.primary_image || '',
  category_name: product.category_name || '',
  is_coming_soon: !!product.is_coming_soon,
  is_in_stock: product.is_in_stock !== false,
  stock_count: product.stock_count ?? null,
})

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: { items: loadWishlist() },
  reducers: {
    toggleWishlist(state, action) {
      const product = action.payload
      const exists = state.items.some((i) => i.id === product.id)
      if (exists) state.items = state.items.filter((i) => i.id !== product.id)
      else state.items.unshift(snapshot(product))
      persist(state.items)
    },
    removeFromWishlist(state, action) {
      state.items = state.items.filter((i) => i.id !== action.payload)
      persist(state.items)
    },
    clearWishlist(state) {
      state.items = []
      persist(state.items)
    },
  },
})

export const { toggleWishlist, removeFromWishlist, clearWishlist } = wishlistSlice.actions
export default wishlistSlice.reducer
