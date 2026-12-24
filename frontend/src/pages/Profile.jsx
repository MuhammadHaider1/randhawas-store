import { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import {
  HiOutlineUser, HiOutlineMail, HiOutlinePhone, HiOutlineSave,
  HiOutlineChatAlt2, HiOutlineIdentification, HiOutlineSparkles, HiOutlineHeart,
  HiOutlineLocationMarker, HiOutlineLockClosed,
} from 'react-icons/hi'
import api from '../utils/api'
import { validateEmail } from '../utils/emailValidation'
import { fetchMe } from '../store/authSlice'
import PasswordToggle from '../components/ui/PasswordToggle'
import Seo from '../components/seo/Seo'

export default function Profile() {
  const dispatch = useDispatch()
  const { user } = useSelector((s) => s.auth)
  const wishlistCount = useSelector((s) => s.wishlist.items.length)
  const [saving, setSaving] = useState(false)
  const [emailError, setEmailError] = useState('')
  const [pwForm, setPwForm] = useState({ old_password: '', new_password: '', confirm_password: '' })
  const [showPw, setShowPw] = useState(false)
  const [pwSaving, setPwSaving] = useState(false)

  const [form, setForm] = useState({
    first_name: '', last_name: '', email: '', phone: '', whatsapp: '',
    address: '', city: '', username: '',
  })

  useEffect(() => {
    if (user) setForm({
      first_name: user.first_name || '',
      last_name: user.last_name || '',
      email: user.email || '',
      phone: user.phone || '',
      whatsapp: user.whatsapp || '',
      address: user.address || '',
      city: user.city || '',
      username: user.username || '',
    })
  }, [user])

  const handleSubmit = async (e) => {
    e.preventDefault()
    const { email: cleanEmail, error: emailProblem } = validateEmail(form.email)
    if (emailProblem) {
      setEmailError(emailProblem)
      toast.error(emailProblem)
      return
    }
    setEmailError('')
    setSaving(true)
    try {
      await api.put('/auth/profile/', { ...form, email: cleanEmail, username: form.username.trim() })
      dispatch(fetchMe())
      toast.success('Profile updated!')
    } catch (err) {
      const data = err.response?.data
      const first = data && typeof data === 'object' ? Object.values(data)[0] : null
      const message = (Array.isArray(first) ? first[0] : first) || data?.error || 'Failed to update profile'
      if (/email/i.test(String(message))) setEmailError(String(message))
      toast.error(String(message))
    } finally {
      setSaving(false)
    }
  }

  const handlePasswordSubmit = async (e) => {
    e.preventDefault()
    if (!pwForm.old_password) return toast.error('Current password is required.')
    if (pwForm.new_password.length < 8) return toast.error('New password must be at least 8 characters.')
    if (pwForm.new_password !== pwForm.confirm_password) return toast.error('Passwords do not match.')
    setPwSaving(true)
    try {
      await api.post('/auth/change-password/', {
        old_password: pwForm.old_password,
        new_password: pwForm.new_password,
      })
      toast.success('Password updated!')
      setPwForm({ old_password: '', new_password: '', confirm_password: '' })
      setShowPw(false)
    } catch (err) {
      const data = err.response?.data
      const first = data && typeof data === 'object' ? Object.values(data)[0] : null
      const message = (Array.isArray(first) ? first[0] : first) || data?.error || 'Failed to update password'
      toast.error(String(message))
    } finally {
      setPwSaving(false)
    }
  }

  if (!user) return null

  const fullName = [form.first_name, form.last_name].filter(Boolean).join(' ') || user.username

  return (
    <>
      <Seo title="My Profile – HR’s Hub" robots="noindex, nofollow" />
      <div className="relative overflow-hidden">
        <div className="pointer-events-none absolute right-0 top-0 h-72 w-72 rounded-full bg-primary-300/25 blur-3xl dark:bg-primary-900/20" aria-hidden="true" />
        <div className="relative mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:py-14">
          <div className="mb-8">
            <span className="section-eyebrow"><HiOutlineSparkles size={14} /> Your account</span>
            <h1 className="section-title mt-2.5">My Profile</h1>
            <p className="section-subtitle mt-2">Keep your contact details up to date for smooth deliveries.</p>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Side card */}
            <motion.aside
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              className="h-fit rounded-[1.9rem] border border-line bg-surface p-6 text-center shadow-soft lg:sticky lg:top-32"
            >
              <div className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-gradient-to-br from-primary-400 via-primary-600 to-primary-900 font-serif text-4xl font-bold text-white shadow-glow ring-4 ring-primary-100 dark:ring-primary-950/60">
                {(fullName || 'U').charAt(0).toUpperCase()}
              </div>
              <p className="mt-4 font-serif text-xl font-semibold text-ink">{fullName}</p>
              <p className="mt-0.5 truncate text-xs text-ink-faint">{user.email || 'No email on file'}</p>
              <div className="mt-5 grid grid-cols-2 gap-2">
                <div className="rounded-2xl bg-surface-2 px-3 py-3">
                  <p className="font-serif text-xl font-bold text-primary-600 dark:text-primary-400">{wishlistCount}</p>
                  <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-ink-faint">Wishlisted</p>
                </div>
                <div className="rounded-2xl bg-surface-2 px-3 py-3">
                  <p className="inline-flex items-center gap-1 font-serif text-xl font-bold text-primary-600 dark:text-primary-400"><HiOutlineIdentification size={17} /></p>
                  <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-ink-faint">@{user.username}</p>
                </div>
              </div>
              <Link to="/wishlist" className="btn-soft mt-4 w-full !py-2.5 text-xs">
                <HiOutlineHeart size={15} /> View Wishlist
              </Link>
              {user.is_admin_user && (
                <Link to="/admin" className="mt-2 block text-xs font-bold text-primary-600 hover:underline dark:text-primary-400">
                  Open Admin Dashboard
                </Link>
              )}
            </motion.aside>

            {/* Form */}
            <div className="space-y-6 lg:col-span-2">
            <motion.form
              onSubmit={handleSubmit}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 }}
              className="space-y-5 rounded-[1.9rem] border border-line bg-surface p-6 shadow-card sm:p-8"
            >
              <div>
                <h2 className="font-serif text-xl font-semibold text-ink">Personal Details</h2>
                <p className="mt-1 text-xs text-ink-soft">Username, email and phone are used to contact you about orders.</p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="profile-first">First Name</label>
                  <div className="relative">
                    <HiOutlineUser size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint" />
                    <input id="profile-first" type="text" value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} className="input !pl-11" />
                  </div>
                </div>
                <div>
                  <label className="label" htmlFor="profile-last">Last Name</label>
                  <div className="relative">
                    <HiOutlineUser size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint" />
                    <input id="profile-last" type="text" value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} className="input !pl-11" />
                  </div>
                </div>
              </div>

              <div>
                <label className="label" htmlFor="profile-username">Username</label>
                <div className="relative">
                  <HiOutlineIdentification size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint" />
                  <input id="profile-username" type="text" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} className="input !pl-11" />
                </div>
              </div>

              <div>
                <label className="label" htmlFor="profile-email">Email</label>
                <div className="relative">
                  <HiOutlineMail size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint" />
                  <input
                    id="profile-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => { setForm({ ...form, email: e.target.value }); if (emailError) setEmailError('') }}
                    className="input !pl-11"
                    aria-invalid={!!emailError}
                    aria-describedby={emailError ? 'profile-email-error' : undefined}
                  />
                </div>
                {emailError && (
                  <p id="profile-email-error" role="alert" className="mt-1.5 text-[11px] font-medium leading-relaxed text-rose-600 dark:text-rose-300">
                    {emailError}
                  </p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="profile-phone">Phone</label>
                  <div className="relative">
                    <HiOutlinePhone size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint" />
                    <input id="profile-phone" type="text" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input !pl-11" />
                  </div>
                </div>
                <div>
                  <label className="label" htmlFor="profile-whatsapp">WhatsApp</label>
                  <div className="relative">
                    <HiOutlineChatAlt2 size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint" />
                    <input id="profile-whatsapp" type="text" value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} className="input !pl-11" />
                  </div>
                </div>
              </div>

              <div>
                <label className="label" htmlFor="profile-address">Delivery Address</label>
                <div className="relative">
                  <HiOutlineLocationMarker size={17} className="pointer-events-none absolute left-4 top-4 text-ink-faint" />
                  <textarea id="profile-address" rows={2} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="House #, street, area…" className="input !pl-11 resize-none" />
                </div>
              </div>
              <div className="sm:max-w-xs">
                <label className="label" htmlFor="profile-city">City</label>
                <input id="profile-city" type="text" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="e.g. Lahore" className="input" />
              </div>

              <button type="submit" disabled={saving} className="btn-primary w-full !py-3.5 disabled:opacity-60">
                <HiOutlineSave size={18} /> {saving ? 'Saving…' : 'Save Changes'}
              </button>
            </motion.form>

            <motion.form
              onSubmit={handlePasswordSubmit}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12 }}
              className="space-y-5 rounded-[1.9rem] border border-line bg-surface p-6 shadow-card sm:p-8"
            >
              <div>
                <h2 className="flex items-center gap-2 font-serif text-xl font-semibold text-ink">
                  <HiOutlineLockClosed size={19} /> Change Password
                </h2>
                <p className="mt-1 text-xs text-ink-soft">Keep your account secure with a new password.</p>
              </div>
              <div>
                <label className="label" htmlFor="profile-old-password">Current Password</label>
                <div className="relative">
                  <HiOutlineLockClosed size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint" />
                  <input
                    id="profile-old-password"
                    type={showPw ? 'text' : 'password'}
                    value={pwForm.old_password}
                    onChange={(e) => setPwForm({ ...pwForm, old_password: e.target.value })}
                    autoComplete="current-password"
                    className="input !pl-11 !pr-12"
                  />
                  <PasswordToggle visible={showPw} onToggle={() => setShowPw((v) => !v)} />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="profile-new-password">New Password</label>
                  <input
                    id="profile-new-password"
                    type={showPw ? 'text' : 'password'}
                    value={pwForm.new_password}
                    onChange={(e) => setPwForm({ ...pwForm, new_password: e.target.value })}
                    autoComplete="new-password"
                    placeholder="At least 8 characters"
                    className="input"
                  />
                </div>
                <div>
                  <label className="label" htmlFor="profile-confirm-password">Confirm Password</label>
                  <input
                    id="profile-confirm-password"
                    type={showPw ? 'text' : 'password'}
                    value={pwForm.confirm_password}
                    onChange={(e) => setPwForm({ ...pwForm, confirm_password: e.target.value })}
                    autoComplete="new-password"
                    placeholder="Repeat new password"
                    className="input"
                  />
                </div>
              </div>
              <button type="submit" disabled={pwSaving} className="btn-primary w-full !py-3.5 disabled:opacity-60">
                <HiOutlineSave size={18} /> {pwSaving ? 'Updating…' : 'Update Password'}
              </button>
            </motion.form>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
