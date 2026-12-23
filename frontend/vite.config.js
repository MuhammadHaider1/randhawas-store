import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': { target: 'http://localhost:8000', changeOrigin: true },
      '/media': { target: 'http://localhost:8000', changeOrigin: true },
    },
  },
  // `vite preview` mirrors the Vercel rewrites (frontend.vercel.json) so the
  // production build can be previewed locally against the live API.
  preview: {
    port: 4173,
    proxy: {
      '/api': { target: 'https://haider67.pythonanywhere.com', changeOrigin: true, secure: true },
      '/media': { target: 'https://haider67.pythonanywhere.com', changeOrigin: true, secure: true },
      '/sitemap.xml': { target: 'https://haider67.pythonanywhere.com', changeOrigin: true, secure: true },
    },
  },
})
