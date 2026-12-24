import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || '/api'

// Do not set a global Content-Type: Axios would turn multipart FormData
// uploads (product images, payment receipts, review photos) into JSON.
const api = axios.create({
  baseURL: API_URL,
})

const PUBLIC_AUTH_PATHS = ['/auth/login/', '/auth/register/', '/auth/refresh/']

api.interceptors.request.use((config) => {
  const url = config.url || ''
  const isPublicAuth = PUBLIC_AUTH_PATHS.some((path) => url.includes(path))
  const token = localStorage.getItem('access')
  if (token && !isPublicAuth) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (r) => r,
  async (error) => {
    const requestUrl = error.config?.url || ''
    const isPublicAuth = PUBLIC_AUTH_PATHS.some((path) => requestUrl.includes(path))
    if (error.response?.status === 401 && !error.config?._retry && !isPublicAuth) {
      error.config._retry = true
      const refresh = localStorage.getItem('refresh')
      if (refresh) {
        try {
          const { data } = await axios.post(`${API_URL}/auth/refresh/`, { refresh })
          localStorage.setItem('access', data.access)
          error.config.headers.Authorization = `Bearer ${data.access}`
          return api(error.config)
        } catch {
          localStorage.removeItem('access')
          localStorage.removeItem('refresh')
        }
      } else {
        localStorage.removeItem('access')
      }
    }
    return Promise.reject(error)
  }
)

export default api
