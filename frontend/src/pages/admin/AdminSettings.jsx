import { useState } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { useSelector } from 'react-redux'
import {
  HiOutlineLockClosed, HiOutlineShieldCheck, HiOutlineSave, HiOutlineUserCircle,
} from 'react-icons/hi'
import api from '../../utils/api'
import PasswordToggle from '../../components/ui/PasswordToggle'
import Seo from '../../components/seo/Seo'
import {
  SOFT_CARD, BTN_PRIMARY, PageHeader, getApiError,
} from './adminUi'

const EMPTY_FORM = { old_password: '', new_password: '', confirm_password: '' }

export default function AdminSettings() {
  const { user } = useSelector((s) => s.auth)
  const [form, setForm] = useState(EMPTY_FORM)
  const [showOld, setShowOld] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.old_password) {
      toast.error('Enter your current password.')
      return
    }
    if (form.new_password.length < 8) {
      toast.error('New password must be at least 8 characters.')
      return
    }
    if (form.new_password !== form.confirm_password) {
      toast.error('New password and confirmation do not match.')
      return
    }
    if (form.new_password === form.old_password) {
      toast.error('New password must be different from the current password.')
      return
    }
    setSaving(true)
    try {
      await api.post('/auth/change-password/', {
        old_password: form.old_password,
        new_password: form.new_password,
      })
      toast.success('Password updated successfully')
      setForm(EMPTY_FORM)
      setShowOld(false)
      setShowNew(false)
      setShowConfirm(false)
    } catch (err) {
      toast.error(getApiError(err, 'Could not update password.'))
    } finally {
      setSaving(false)
    }
  }

  const fullName = [user?.first_name, user?.last_name].filter(Boolean).join(' ') || user?.username
  const initial = (fullName || 'A').charAt(0).toUpperCase()

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <Seo title="Admin Settings – HR’s Hub" robots="noindex, nofollow" />
      <PageHeader
        eyebrow="Account & Security"
        title="Settings"
        subtitle="Manage your administrator account and keep your password secure."
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <section className={`${SOFT_CARD} h-fit p-5 sm:p-6`}>
          <div className="flex items-center gap-4">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-gradient-to-br from-primary-500 via-primary-600 to-primary-900 font-serif text-2xl font-bold text-white shadow-soft">
              {initial}
            </span>
            <div className="min-w-0">
              <p className="truncate font-serif text-xl font-semibold text-ink">{fullName || 'Administrator'}</p>
              <p className="truncate text-xs text-ink-faint">@{user?.username}</p>
            </div>
          </div>
          <div className="mt-5 space-y-3 border-t border-line pt-5 text-sm">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-faint">Email</p>
              <p className="mt-1 break-all font-semibold text-ink">{user?.email || '—'}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-faint">Role</p>
              <p className="mt-1 inline-flex items-center gap-1.5 font-semibold text-primary-600 dark:text-primary-300">
                <HiOutlineShieldCheck size={16} /> Administrator
              </p>
            </div>
          </div>
          <p className="mt-5 rounded-xl border border-line bg-surface-2/60 px-3.5 py-3 text-[11px] leading-relaxed text-ink-soft">
            Use a strong password with letters, numbers and symbols. This password also works for the Django admin panel.
          </p>
        </section>

        <section className={`${SOFT_CARD} p-5 sm:p-6 lg:col-span-2`}>
          <div className="mb-5">
            <p className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-primary-600 dark:text-primary-400">
              <HiOutlineLockClosed size={13} /> Password
            </p>
            <h2 className="font-serif text-2xl font-semibold text-ink">Change Password</h2>
            <p className="mt-1 text-xs leading-relaxed text-ink-soft">
              Enter your current password, then choose a new one. You will stay signed in on this device.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label className="label" htmlFor="settings-old-password">Current Password</label>
              <div className="relative">
                <HiOutlineLockClosed size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint" />
                <input
                  id="settings-old-password"
                  type={showOld ? 'text' : 'password'}
                  value={form.old_password}
                  onChange={(e) => setForm({ ...form, old_password: e.target.value })}
                  autoComplete="current-password"
                  className="input !pl-11 !pr-12"
                  placeholder="Enter current password"
                  required
                />
                <PasswordToggle visible={showOld} onToggle={() => setShowOld((v) => !v)} />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="settings-new-password">New Password</label>
                <div className="relative">
                  <HiOutlineLockClosed size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint" />
                  <input
                    id="settings-new-password"
                    type={showNew ? 'text' : 'password'}
                    value={form.new_password}
                    onChange={(e) => setForm({ ...form, new_password: e.target.value })}
                    autoComplete="new-password"
                    className="input !pl-11 !pr-12"
                    placeholder="At least 8 characters"
                    minLength={8}
                    required
                  />
                  <PasswordToggle visible={showNew} onToggle={() => setShowNew((v) => !v)} />
                </div>
              </div>
              <div>
                <label className="label" htmlFor="settings-confirm-password">Confirm New Password</label>
                <div className="relative">
                  <HiOutlineLockClosed size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint" />
                  <input
                    id="settings-confirm-password"
                    type={showConfirm ? 'text' : 'password'}
                    value={form.confirm_password}
                    onChange={(e) => setForm({ ...form, confirm_password: e.target.value })}
                    autoComplete="new-password"
                    className="input !pl-11 !pr-12"
                    placeholder="Repeat new password"
                    minLength={8}
                    required
                  />
                  <PasswordToggle visible={showConfirm} onToggle={() => setShowConfirm((v) => !v)} />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 border-t border-line pt-4">
              <button type="submit" disabled={saving} className={BTN_PRIMARY}>
                <HiOutlineSave size={16} /> {saving ? 'Updating…' : 'Update Password'}
              </button>
              <span className="inline-flex items-center gap-1.5 text-[11px] text-ink-faint">
                <HiOutlineUserCircle size={14} /> Signed in as {user?.username}
              </span>
            </div>
          </form>
        </section>
      </div>
    </motion.div>
  )
}
