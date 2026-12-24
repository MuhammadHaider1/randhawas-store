import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { HiOutlineUser, HiOutlineLockClosed, HiOutlineArrowRight, HiOutlineSparkles } from 'react-icons/hi'
import { login } from '../store/authSlice'
import Logo from '../components/ui/Logo'
import PasswordToggle from '../components/ui/PasswordToggle'
import { validateEmail } from '../utils/emailValidation'
import Seo from '../components/seo/Seo'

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
    <div className="relative flex min-h-[80vh] items-center justify-center overflow-hidden px-4 py-14">
      <Seo title="Sign In – HR’s Hub" robots="noindex, nofollow" />
      <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-primary-300/30 blur-3xl dark:bg-primary-900/25" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-luxury-gold/20 blur-3xl" aria-hidden="true" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="relative w-full max-w-md rounded-[2rem] border border-line bg-surface p-8 shadow-card sm:p-9"
      >
        <div className="text-center">
          <Logo size="md" />
          <h1 className="mt-6 font-serif text-3xl font-semibold text-ink">Welcome Back</h1>
          <p className="mt-1.5 text-sm text-ink-soft">Sign in to your account to continue</p>
        </div>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4" noValidate>
          <div>
            <label className="label" htmlFor="login-username">Username or Email</label>
            <div className="relative">
              <HiOutlineUser size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint" />
              <input
                id="login-username"
                type="text"
                name="username"
                value={form.username}
                onChange={(e) => { setForm({ ...form, username: e.target.value }); if (formError) setFormError('') }}
                placeholder="Username or email"
                autoComplete="username"
                className="input !pl-11"
                aria-invalid={!!formError}
                aria-describedby={formError ? 'login-error' : undefined}
                required
              />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="login-password">Password</label>
            <div className="relative">
              <HiOutlineLockClosed size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint" />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
                autoComplete="current-password"
                className="input !pl-11 !pr-12"
                required
              />
              <PasswordToggle visible={showPassword} onToggle={() => setShowPassword((prev) => !prev)} />
            </div>
          </div>

          {formError && (
            <p id="login-error" role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium leading-relaxed text-rose-700 dark:border-rose-700/30 dark:bg-rose-500/10 dark:text-rose-300">
              {formError}
            </p>
          )}

          <button type="submit" disabled={loading} className="btn-primary group w-full !py-3.5 disabled:opacity-60">
            {loading ? 'Signing in…' : 'Sign In'} {!loading && <HiOutlineArrowRight size={17} className="transition-transform group-hover:translate-x-1" />}
          </button>
        </form>

        <div className="mt-6 flex items-center gap-2 rounded-2xl border border-line bg-surface-2 px-4 py-3">
          <HiOutlineSparkles size={16} className="shrink-0 text-luxury-gold" />
          <p className="text-[11px] leading-snug text-ink-soft">New here? You can also check out as a guest — no account needed.</p>
        </div>

        <p className="mt-6 text-center text-sm text-ink-soft">
          Don’t have an account?{' '}
          <Link to="/register" className="font-bold text-primary-600 hover:underline dark:text-primary-400">Create one</Link>
        </p>
      </motion.div>
    </div>
  )
}
