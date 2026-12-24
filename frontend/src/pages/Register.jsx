import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import {
  HiOutlineUser, HiOutlineMail, HiOutlineLockClosed, HiOutlinePhone,
  HiOutlineIdentification, HiOutlineChatAlt2, HiOutlineArrowRight,
} from 'react-icons/hi'
import { register } from '../store/authSlice'
import Logo from '../components/ui/Logo'
import PasswordToggle from '../components/ui/PasswordToggle'
import { validateEmail } from '../utils/emailValidation'
import Seo from '../components/seo/Seo'

const FIELDS = [
  { name: 'username', label: 'Username *', type: 'text', icon: HiOutlineUser, placeholder: 'Choose a username', required: true, span: true },
  { name: 'email', label: 'Email *', type: 'email', icon: HiOutlineMail, placeholder: 'you@example.com', required: true, span: true },
  { name: 'password', label: 'Password *', type: 'password', icon: HiOutlineLockClosed, placeholder: 'At least 8 characters', required: true, minLength: 8, span: true },
  { name: 'first_name', label: 'First Name', type: 'text', icon: HiOutlineIdentification, placeholder: 'First name' },
  { name: 'last_name', label: 'Last Name', type: 'text', icon: HiOutlineIdentification, placeholder: 'Last name' },
  { name: 'phone', label: 'Phone', type: 'tel', icon: HiOutlinePhone, placeholder: '03XX XXXXXXX' },
  { name: 'whatsapp', label: 'WhatsApp', type: 'tel', icon: HiOutlineChatAlt2, placeholder: '03XX XXXXXXX' },
]

export default function Register() {
  const [form, setForm] = useState({ username: '', email: '', password: '', first_name: '', last_name: '', phone: '', whatsapp: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [emailError, setEmailError] = useState('')
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { loading } = useSelector((s) => s.auth)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.username.trim()) {
      toast.error('Username is required.')
      return
    }
    const { email: cleanEmail, error: emailProblem } = validateEmail(form.email)
    if (emailProblem) {
      setEmailError(emailProblem)
      toast.error(emailProblem)
      return
    }
    if (form.password.length < 8) {
      toast.error('Password must be at least 8 characters.')
      return
    }
    setEmailError('')
    const result = await dispatch(register({ ...form, username: form.username.trim(), email: cleanEmail }))
    if (result.meta.requestStatus === 'fulfilled') {
      toast.success('Account created!')
      navigate('/')
    } else {
      const message = result.payload || 'Registration failed'
      if (/email/i.test(message)) setEmailError(message)
      toast.error(message)
    }
  }

  return (
    <div className="relative flex min-h-[80vh] items-center justify-center overflow-hidden px-4 py-14">
      <Seo title="Create Account – HR’s Hub" robots="noindex, nofollow" />
      <div className="pointer-events-none absolute -right-24 top-10 h-72 w-72 rounded-full bg-primary-300/30 blur-3xl dark:bg-primary-900/25" aria-hidden="true" />
      <div className="pointer-events-none absolute -left-20 bottom-0 h-72 w-72 rounded-full bg-luxury-gold/20 blur-3xl" aria-hidden="true" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="relative w-full max-w-lg rounded-[2rem] border border-line bg-surface p-8 shadow-card sm:p-9"
      >
        <div className="text-center">
          <Logo size="md" />
          <h1 className="mt-6 font-serif text-3xl font-semibold text-ink">Create Your Account</h1>
          <p className="mt-1.5 text-sm text-ink-soft">Join HR’s Hub for a faster, more personal shopping experience</p>
        </div>

        <form onSubmit={handleSubmit} className="mt-7 grid gap-4 sm:grid-cols-2" noValidate>
          {FIELDS.map((field) => {
            const Icon = field.icon
            const isPassword = field.name === 'password'
            const isEmail = field.name === 'email'
            const shownType = isPassword && showPassword ? 'text' : field.type
            return (
              <div key={field.name} className={field.span ? 'sm:col-span-2' : ''}>
                <label className="label" htmlFor={`reg-${field.name}`}>{field.label}</label>
                <div className="relative">
                  <Icon size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint" />
                  <input
                    id={`reg-${field.name}`}
                    type={shownType}
                    name={field.name}
                    value={form[field.name]}
                    onChange={(e) => {
                      setForm({ ...form, [field.name]: e.target.value })
                      if (isEmail && emailError) setEmailError('')
                    }}
                    placeholder={field.placeholder}
                    required={field.required}
                    minLength={field.minLength}
                    autoComplete={field.name === 'password' ? 'new-password' : field.name}
                    className={`input !pl-11 ${isPassword ? '!pr-12' : ''}`}
                    aria-invalid={isEmail && !!emailError}
                    aria-describedby={isEmail && emailError ? 'reg-email-error' : undefined}
                  />
                  {isPassword && (
                    <PasswordToggle visible={showPassword} onToggle={() => setShowPassword((prev) => !prev)} />
                  )}
                </div>
                {isEmail && emailError && (
                  <p id="reg-email-error" role="alert" className="mt-1.5 text-[11px] font-medium leading-relaxed text-rose-600 dark:text-rose-300">
                    {emailError}
                  </p>
                )}
                {isEmail && !emailError && (
                  <p className="mt-1.5 text-[11px] leading-relaxed text-ink-faint">
                    Use a real inbox — disposable and temporary emails are not accepted.
                  </p>
                )}
              </div>
            )
          })}

          <button type="submit" disabled={loading} className="btn-primary group mt-1 w-full !py-3.5 sm:col-span-2 disabled:opacity-60">
            {loading ? 'Creating Account…' : 'Create Account'}
            {!loading && <HiOutlineArrowRight size={17} className="transition-transform group-hover:translate-x-1" />}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-ink-soft">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-primary-600 hover:underline dark:text-primary-400">Sign In</Link>
        </p>
      </motion.div>
    </div>
  )
}
