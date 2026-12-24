import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { register } from '../store/authSlice'
import PasswordToggle from '../components/ui/PasswordToggle'
import { validateEmail } from '../utils/emailValidation'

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
    if (result.meta.requestStatus === 'fulfilled') { toast.success('Account created!'); navigate('/') }
    else {
      const message = result.payload || 'Registration failed'
      if (/email/i.test(message)) setEmailError(message)
      toast.error(message)
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-20">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white rounded-2xl p-8 border">
        <h1 className="font-serif text-2xl font-semibold text-center mb-6">Create Account</h1>
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {['username','email','password','first_name','last_name','phone','whatsapp'].map((field) => (
            <div key={field}>
              <label htmlFor={`reg-${field}`} className="text-sm font-medium capitalize">{field.replace('_', ' ')}{['username','email','password'].includes(field) ? ' *' : ''}</label>
              <div className="relative mt-1">
                <input
                  id={`reg-${field}`}
                  type={field === 'password' ? (showPassword ? 'text' : 'password') : field === 'email' ? 'email' : 'text'}
                  name={field}
                  value={form[field]}
                  onChange={(e) => {
                    setForm({ ...form, [field]: e.target.value })
                    if (field === 'email' && emailError) setEmailError('')
                  }}
                  aria-invalid={field === 'email' ? !!emailError : undefined}
                  aria-describedby={field === 'email' && emailError ? 'reg-email-error' : undefined}
                  className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none ${field === 'password' ? 'pr-12' : ''}`}
                  required={['username','email','password'].includes(field)}
                />
                {field === 'password' && (
                  <PasswordToggle visible={showPassword} onToggle={() => setShowPassword((prev) => !prev)} />
                )}
              </div>
              {field === 'email' && emailError && (
                <p id="reg-email-error" role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
                  {emailError}
                </p>
              )}
            </div>
          ))}
          <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-60">{loading ? 'Creating...' : 'Create Account'}</button>
        </form>
        <p className="text-sm text-center text-gray-500 mt-6">Already have an account? <Link to="/login" className="text-primary-600 hover:underline">Sign In</Link></p>
      </motion.div>
    </div>
  )
}
