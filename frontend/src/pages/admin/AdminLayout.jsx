import { useEffect, useState } from 'react'
import { NavLink, Outlet, Navigate, Link, useNavigate, useLocation } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import {
  HiChartBar, HiCube, HiClipboardList, HiUsers, HiStar, HiLogout,
  HiMenu, HiX, HiOutlineExternalLink, HiOutlineSparkles, HiOutlineCog,
  HiOutlineBookOpen,
} from 'react-icons/hi'
import { logout } from '../../store/authSlice'
import { LogoMark } from '../../components/ui/Logo'
import ThemeSwitcher from '../../components/ui/ThemeSwitcher'
import Seo from '../../components/seo/Seo'

const navItems = [
  { to: '/admin', label: 'Dashboard', icon: HiChartBar, end: true, description: 'Atelier overview' },
  { to: '/admin/products', label: 'Products', icon: HiCube, description: 'Catalogue & stock' },
  { to: '/admin/blog', label: 'Blog', icon: HiOutlineBookOpen, description: 'Journal articles' },
  { to: '/admin/orders', label: 'Orders', icon: HiClipboardList, description: 'Payments & fulfilment' },
  { to: '/admin/customers', label: 'Customers', icon: HiUsers, description: 'Clientele' },
  { to: '/admin/reviews', label: 'Reviews', icon: HiStar, description: 'Moderation' },
  { to: '/admin/settings', label: 'Settings', icon: HiOutlineCog, description: 'Account & security' },
]

const pageNames = {
  '/admin': 'Dashboard',
  '/admin/products': 'Products',
  '/admin/blog': 'Blog',
  '/admin/orders': 'Orders',
  '/admin/customers': 'Customers',
  '/admin/reviews': 'Reviews',
  '/admin/settings': 'Settings',
}

function AdminSplash() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
      <Seo title="Admin Dashboard – HR’s Hub" robots="noindex, nofollow" />
      <div className="flex flex-col items-center gap-4 text-center">
        <LogoMark size="lg" />
        <p className="font-serif text-2xl font-semibold text-ink">Opening the Atelier</p>
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-ink-faint">Verifying your access…</p>
      </div>
    </div>
  )
}

export default function AdminLayout() {
  const { user, isAuthenticated, initialized } = useSelector((s) => s.auth)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    setSidebarOpen(false)
  }, [location.pathname])

  useEffect(() => {
    document.body.style.overflow = sidebarOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [sidebarOpen])

  if (!initialized) return <AdminSplash />
  if (!isAuthenticated || !user?.is_admin_user) return <Navigate to="/login" replace />

  const pageName = pageNames[location.pathname] || 'Admin'

  const handleLogout = () => {
    dispatch(logout())
    toast.success('Signed out of the atelier')
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <Seo title="Admin Dashboard – HR’s Hub" robots="noindex, nofollow" />
      {/* Mobile backdrop */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.button
            type="button"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            aria-label="Close navigation menu"
            className="fixed inset-0 z-40 bg-[#1C1917]/55 backdrop-blur-sm lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 flex w-[282px] shrink-0 flex-col border-r border-line bg-surface transition-transform duration-300 ease-out lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
            sidebarOpen ? 'translate-x-0 shadow-card' : '-translate-x-full'
          }`}
          aria-label="Admin navigation"
        >
          {/* Brand */}
          <div className="flex items-center justify-between gap-3 border-b border-line px-6 py-5">
            <Link to="/admin" className="flex min-w-0 items-center gap-3" onClick={() => setSidebarOpen(false)}>
              <LogoMark size="sm" />
              <span className="min-w-0 leading-none">
                <span className="block whitespace-nowrap font-serif text-[22px] font-bold tracking-tight text-ink">
                  HR&rsquo;s <span className="text-primary-600 dark:text-primary-400">Hub</span>
                </span>
                <span className="mt-1.5 block text-[9px] font-bold uppercase tracking-[0.3em] text-luxury-gold-deep dark:text-luxury-gold">
                  Atelier Admin
                </span>
              </span>
            </Link>
            <button
              type="button"
              className="grid h-9 w-9 place-items-center rounded-full border border-line text-ink-soft transition-colors hover:bg-surface-2 lg:hidden"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close menu"
            >
              <HiX size={19} />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto px-4 py-5">
            <p className="px-3 pb-3 text-[10px] font-bold uppercase tracking-[0.24em] text-ink-faint">Workspace</p>
            <div className="space-y-1.5">
              {navItems.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `group flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold transition-all duration-300 ${
                      isActive
                        ? 'bg-primary-600 text-white shadow-glow'
                        : 'text-ink-soft hover:bg-surface-2 hover:text-primary-600 dark:hover:text-primary-300'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg transition-colors ${
                        isActive ? 'bg-white/15 text-luxury-gold-soft' : 'bg-surface-2 text-ink-soft group-hover:bg-primary-50 group-hover:text-primary-600 dark:group-hover:bg-primary-950/40'
                      }`}>
                        <Icon size={17} />
                      </span>
                      <span className="flex-1">{label}</span>
                      {isActive && <HiOutlineSparkles size={14} className="text-luxury-gold-soft" />}
                    </>
                  )}
                </NavLink>
              ))}
            </div>

            <div className="mt-7 rounded-2xl border border-line bg-gradient-to-br from-surface-2 to-surface p-4">
              <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-primary-600 dark:text-primary-400">
                <HiOutlineSparkles size={12} className="text-luxury-gold" /> Quick tip
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">
                Orders paid by EasyPaisa or bank transfer need receipt verification before dispatch.
              </p>
            </div>
          </nav>

          {/* Account footer */}
          <div className="border-t border-line p-4">
            <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface-2/70 px-3 py-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-primary-500 via-primary-600 to-primary-900 font-serif text-base font-bold text-white shadow-soft">
                {user.username?.charAt(0).toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink">{user.username}</p>
                <p className="truncate text-[10px] font-bold uppercase tracking-[0.16em] text-ink-faint">Administrator</p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-ink-soft transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
                aria-label="Logout"
                title="Logout"
              >
                <HiLogout size={17} />
              </button>
            </div>
            <div className="mt-3 flex items-center justify-between px-1">
              <ThemeSwitcher tone="auto" />
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-ink-soft transition-colors hover:text-primary-600 dark:hover:text-primary-300"
              >
                Boutique <HiOutlineExternalLink size={12} />
              </Link>
            </div>
          </div>
        </aside>

        {/* Main column */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 border-b border-line bg-canvas/85 backdrop-blur-md">
            <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
              <div className="flex min-w-0 items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSidebarOpen(true)}
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-surface text-ink-soft transition-colors hover:border-primary-200 hover:text-primary-600 lg:hidden"
                  aria-label="Open menu"
                >
                  <HiMenu size={21} />
                </button>
                <div className="min-w-0">
                  <p className="hidden text-[10px] font-bold uppercase tracking-[0.24em] text-ink-faint sm:block">
                    Admin Studio <span className="mx-1.5 text-luxury-gold">/</span> {pageName}
                  </p>
                  <p className="truncate font-serif text-lg font-semibold leading-none text-ink sm:hidden">{pageName}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  to="/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.12em] text-ink-soft transition-all hover:border-primary-200 hover:bg-primary-50 hover:text-primary-600 dark:hover:bg-primary-950/40 dark:hover:text-primary-300"
                >
                  <span className="hidden sm:inline">View boutique</span>
                  <span className="sm:hidden">Shop</span>
                  <HiOutlineExternalLink size={13} />
                </Link>
              </div>
            </div>
          </header>

          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <div className="mx-auto w-full max-w-[1400px]">
              <Outlet />
            </div>
          </main>

          <footer className="px-4 pb-6 text-center text-[11px] text-ink-faint sm:px-6 lg:px-8">
            HR&rsquo;s Hub · Atelier Admin — {new Date().getFullYear()}
          </footer>
        </div>
      </div>
    </div>
  )
}
