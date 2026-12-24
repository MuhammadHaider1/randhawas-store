import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { login } from '../store/authSlice'
import PasswordToggle from '../components/ui/PasswordToggle'
import { validateEmail } from '../utils/emailValidation'

export default function Login() {
  const [form, setForm] = useState({ username: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [formError, setFormError] = useState('')
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { loading } = useSelector((s) => s.auth)

  const handleSubmit = async (e) => {
    e.preventDefault()
    const identifier = form.username.trim()
    if (!identifier) {
      setFormError('Username or email is required.')
      return
    }
    if (!form.password) {
      setFormError('Password is required.')
      return
    }

    let loginUsername = identifier
    if (identifier.includes('@')) {
      const { email, error } = validateEmail(identifier)
      if (error) {
        setFormError(error)
        toast.error(error)
        return
      }
      loginUsername = email
    }

    setFormError('')
    const result = await dispatch(login({ username: loginUsername, password: form.password }))
    if (result.meta.requestStatus === 'fulfilled') {
      toast.success('Welcome back!')
      const user = result.payload?.user
      if (user?.is_admin_user) navigate('/admin')
      else navigate('/')
    } else {
      const message = result.payload || 'Login failed'
      setFormError(message)
      toast.error(message)
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-20">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white rounded-2xl p-8 border">
        <h1 className="font-serif text-2xl font-semibold text-center mb-6">Sign In</h1>
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="login-username" className="text-sm font-medium">Username or Email</label>
            <input
              id="login-username"
              type="text"
              name="username"
              value={form.username}
              onChange={(e) => { setForm({ ...form, username: e.target.value }); if (formError) setFormError('') }}
              placeholder="Username or email"
              autoComplete="username"
              aria-invalid={!!formError}
              aria-describedby={formError ? 'login-error' : undefined}
              className="w-full mt-1 px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
              required
            />
          </div>
          <div>
            <label htmlFor="login-password" className="text-sm font-medium">Password</label>
            <div className="relative mt-1">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                autoComplete="current-password"
                className="w-full pl-4 pr-12 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                required
              />
              <PasswordToggle visible={showPassword} onToggle={() => setShowPassword((prev) => !prev)} />
            </div>
          </div>
          {formError && (
            <p id="login-error" role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium leading-relaxed text-rose-700">
              {formError}
            </p>
          )}
          <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-60">{loading ? 'Signing in...' : 'Sign In'}</button>
        </form>
        <p className="text-sm text-center text-gray-500 mt-6">Don't have an account? <Link to="/register" className="text-primary-600 hover:underline">Register</Link></p>
      </motion.div>
    </div>
  )
}
