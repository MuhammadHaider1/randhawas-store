import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../utils/api'

// Accepts either a plain params object (legacy call style) or `{ params, append }`
// so filter changes reset the list while "Load more" appends the next page.
export const fetchProducts = createAsyncThunk('products/fetchProducts', async (arg) => {
  const wrapped = arg && typeof arg === 'object' && 'params' in arg
  const params = wrapped ? arg.params : (arg || {})
  const append = wrapped ? !!arg.append : false
  const { data } = await api.get('/products/', { params })
  return {
    items: data.results || data,
    total: data.count ?? (data.results || data).length,
    next: data.next || null,
    params,
    append,
  }
})
export const fetchProduct = createAsyncThunk('products/fetchProduct', async (slug) => {
  const { data } = await api.get(`/products/${slug}/`); return data
})
export const fetchCategories = createAsyncThunk('products/fetchCategories', async () => {
  const { data } = await api.get('/products/categories/'); return data
})
export const fetchFeatured = createAsyncThunk('products/fetchFeatured', async () => {
  const { data } = await api.get('/products/featured/'); return data
})
export const fetchComingSoon = createAsyncThunk('products/fetchComingSoon', async () => {
  const { data } = await api.get('/products/coming-soon/'); return data
})
export const fetchSiteBanners = createAsyncThunk('products/fetchSiteBanners', async () => {
  const { data } = await api.get('/products/banners/'); return data
})

const productSlice = createSlice({
  name: 'products',
  initialState: {
    items: [],
    featured: [],
    comingSoon: [],
    categories: [],
    siteBanners: {},
    current: null,
    currentLoading: false,
    total: 0,
    next: null,
    loading: false,
    activeRequestId: null,
    error: null,
  },
  reducers: {
    clearCurrent(state) { state.current = null },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state, action) => {
        state.loading = true
        state.error = null
        state.activeRequestId = action.meta.requestId
        // A fresh (non-append) query should not keep showing stale results.
        if (!action.meta.arg?.append) state.next = null
      })
      .addCase(fetchProducts.fulfilled, (state, { payload, meta }) => {
        if (state.activeRequestId && state.activeRequestId !== meta.requestId) return
        state.loading = false
        state.items = payload.append ? [...state.items, ...payload.items] : payload.items
        state.total = payload.total
        state.next = payload.next
      })
      .addCase(fetchProducts.rejected, (state, { error, meta }) => {
        if (state.activeRequestId && state.activeRequestId !== meta.requestId) return
        state.loading = false
        state.error = error.message
      })
      .addCase(fetchProduct.pending, (state) => {
        state.currentLoading = true
        state.current = null
      })
      .addCase(fetchProduct.fulfilled, (state, { payload }) => {
        state.currentLoading = false
        state.current = payload
      })
      .addCase(fetchProduct.rejected, (state) => {
        state.currentLoading = false
        state.current = null
      })
      .addCase(fetchFeatured.fulfilled, (state, { payload }) => { state.featured = payload.results || payload })
      .addCase(fetchComingSoon.fulfilled, (state, { payload }) => { state.comingSoon = payload.results || payload })
      .addCase(fetchCategories.fulfilled, (state, { payload }) => { state.categories = payload.results || payload })
      .addCase(fetchSiteBanners.fulfilled, (state, { payload }) => {
        const list = payload.results || payload || []
        state.siteBanners = list.reduce((map, banner) => {
          if (banner?.page) map[banner.page] = banner
          return map
        }, {})
      })
  },
})

export const { clearCurrent } = productSlice.actions
export default productSlice.reducer
