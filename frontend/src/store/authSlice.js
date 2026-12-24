import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../utils/api'

function extractError(err, fallback) {
  const data = err?.response?.data
  if (!data) return err?.message || fallback
  if (typeof data === 'string') return data
  if (data.error) return String(data.error)
  if (data.detail) return String(data.detail)
  if (typeof data === 'object') {
    const first = Object.values(data)[0]
    if (Array.isArray(first) && first.length) return String(first[0])
    if (first != null) return String(first)
  }
  return fallback
}

export const login = createAsyncThunk('auth/login', async (creds, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/login/', creds)
    localStorage.setItem('access', data.access); localStorage.setItem('refresh', data.refresh)
    return data
  } catch (err) { return rejectWithValue(extractError(err, 'Login failed')) }
})

export const register = createAsyncThunk('auth/register', async (userData, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/register/', userData)
    localStorage.setItem('access', data.access); localStorage.setItem('refresh', data.refresh)
    return data
  } catch (err) { return rejectWithValue(extractError(err, 'Registration failed')) }
})

export const fetchMe = createAsyncThunk('auth/fetchMe', async (_, { rejectWithValue }) => {
  try { const { data } = await api.get('/auth/me/'); return data }
  catch { return rejectWithValue('Not authenticated') }
})

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    loading: false,
    error: null,
    isAuthenticated: !!localStorage.getItem('access'),
    // If a token exists we wait for /auth/me/ before treating the user as signed out.
    initialized: !localStorage.getItem('access'),
  },
  reducers: {
    logout(state) {
      state.user = null
      state.isAuthenticated = false
      state.initialized = true
      localStorage.removeItem('access')
      localStorage.removeItem('refresh')
    },
    clearError(state) { state.error = null },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => { state.loading = true; state.error = null })
      .addCase(login.fulfilled, (state, { payload }) => {
        state.loading = false
        state.user = payload.user
        state.isAuthenticated = true
        state.initialized = true
      })
      .addCase(login.rejected, (state, { payload }) => { state.loading = false; state.error = payload })
      .addCase(register.pending, (state) => { state.loading = true; state.error = null })
      .addCase(register.fulfilled, (state, { payload }) => {
        state.loading = false
        state.user = payload.user
        state.isAuthenticated = true
        state.initialized = true
      })
      .addCase(register.rejected, (state, { payload }) => { state.loading = false; state.error = payload })
      .addCase(fetchMe.pending, (state) => { state.error = null })
      .addCase(fetchMe.fulfilled, (state, { payload }) => {
        state.user = payload
        state.isAuthenticated = true
        state.initialized = true
      })
      .addCase(fetchMe.rejected, (state) => {
        state.user = null
        state.isAuthenticated = false
        state.initialized = true
      })
  },
})

export const { logout, clearError } = authSlice.actions
export default authSlice.reducer
