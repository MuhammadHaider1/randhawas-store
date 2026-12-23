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
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { loading } = useSelector((s) => s.auth)

  const handleSubmit = async (e) => {
    e.preventDefault()
    const result = await dispatch(register(form))
    if (result.meta.requestStatus === 'fulfilled') {
      toast.success('Account created!')
      navigate('/')
    } else toast.error(result.payload || 'Registration failed')
  }

  return (
    <div className="relative flex min-h-[80vh] items-center justify-center overflow-hidden px-4 py-14">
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

        <form onSubmit={handleSubmit} className="mt-7 grid gap-4 sm:grid-cols-2">
          {FIELDS.map((field) => {
            const Icon = field.icon
            return (
              <div key={field.name} className={field.span ? 'sm:col-span-2' : ''}>
                <label className="label" htmlFor={`reg-${field.name}`}>{field.label}</label>
                <div className="relative">
                  <Icon size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint" />
                  <input
                    id={`reg-${field.name}`}
                    type={field.type}
                    name={field.name}
                    value={form[field.name]}
                    onChange={(e) => setForm({ ...form, [field.name]: e.target.value })}
                    placeholder={field.placeholder}
                    required={field.required}
                    minLength={field.minLength}
                    autoComplete={field.name === 'password' ? 'new-password' : field.name}
                    className="input !pl-11"
                  />
                </div>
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
