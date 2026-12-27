import { useState, useRef, useEffect, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useSelector, useDispatch } from 'react-redux'
import {
  HiOutlineMenuAlt3, HiOutlineX, HiOutlineShoppingBag, HiOutlineUser, HiOutlineSearch,
  HiOutlineHeart, HiOutlineLogout, HiOutlineCog, HiOutlineChevronDown, HiOutlineChevronRight,
  HiOutlineShieldCheck, HiOutlineSparkles, HiOutlineTruck, HiOutlineChatAlt2,
} from 'react-icons/hi'
import { logout } from '../../store/authSlice'
import { ThemePanel } from '../ui/ThemeSwitcher'
import Logo from '../ui/Logo'

const openChat = () => window.dispatchEvent(new CustomEvent('hrs:open-chat'))

const links = [
  { to: '/', label: 'Home' },
  { to: '/shop', label: 'Shop' },
  { to: '/about', label: 'About Us' },
  { to: '/journey', label: 'Journey' },
  { to: '/blog', label: 'Blog' },
]

const isLinkActive = (link, pathname, search) => {
  if (link.to === '/') return pathname === '/'
  if (link.to === '/shop') return pathname === '/shop' || pathname.startsWith('/shop/') && !search.includes('is_featured=true')
  return pathname === link.to || pathname.startsWith(`${link.to}/`)
}

export default function Navbar({ onCartOpen, onSearchOpen }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [megaOpen, setMegaOpen] = useState(false)
  const [openParent, setOpenParent] = useState(null)
  const dropdownRef = useRef(null)
  const megaRef = useRef(null)
  const closeTimer = useRef(null)

  const { itemCount } = useSelector((s) => s.cart)
  const { user } = useSelector((s) => s.auth)
  const { categories } = useSelector((s) => s.products)
  const wishlistCount = useSelector((s) => s.wishlist.items.length)

  const dispatch = useDispatch()
  const location = useLocation()
  const navigate = useNavigate()
  const catList = Array.isArray(categories) ? categories : []

  useEffect(() => {
    setMobileOpen(false)
    setMegaOpen(false)
    setDropdownOpen(false)
  }, [location.pathname, location.search])

  useEffect(() => {
    const handleClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setDropdownOpen(false)
      if (megaRef.current && !megaRef.current.contains(e.target)) setMegaOpen(false)
    }
    const handleKey = (e) => {
      if (e.key === 'Escape') { setMegaOpen(false); setDropdownOpen(false); setMobileOpen(false) }
    }
    document.addEventListener('mousedown', handleClick)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handleClick)
      document.removeEventListener('keydown', handleKey)
    }
  }, [])

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [mobileOpen])

  const displayName = user?.first_name || user?.username || 'User'

  const openMega = useCallback(() => {
    clearTimeout(closeTimer.current)
    setMegaOpen(true)
  }, [])
  const scheduleCloseMega = useCallback(() => {
    closeTimer.current = setTimeout(() => setMegaOpen(false), 160)
  }, [])

  const handleLogout = () => {
    dispatch(logout())
    setDropdownOpen(false)
    setMobileOpen(false)
    navigate('/')
  }

  const handleChat = () => {
    setMobileOpen(false)
    openChat()
  }

  return (
    <nav className="relative z-50 border-b border-line bg-canvas/85 backdrop-blur-md transition-colors duration-300">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-[72px] items-center justify-between gap-3 lg:grid lg:grid-cols-[1fr_auto_1fr]">
          {/* Left: mobile menu + logo */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              className="btn-icon -ml-2 lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <HiOutlineMenuAlt3 size={24} />
            </button>
            <Logo size="md" className="transition-opacity duration-300 hover:opacity-85" />
          </div>

          {/* Center: desktop navigation */}
          <div className="hidden items-center gap-7 lg:flex xl:gap-9">
            {links.slice(0, 2).map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className={`nav-link ${isLinkActive(l, location.pathname, location.search) ? 'is-active' : ''}`}
              >
                {l.label}
              </Link>
            ))}

            {/* Categories mega menu */}
            <div
              className="relative"
              ref={megaRef}
              onMouseEnter={openMega}
              onMouseLeave={scheduleCloseMega}
            >
              <button
                type="button"
                onClick={() => setMegaOpen((o) => !o)}
                className={`nav-link ${megaOpen ? 'is-active' : ''}`}
                aria-expanded={megaOpen}
                aria-haspopup="true"
              >
                Categories
                <HiOutlineChevronDown size={13} className={`transition-transform duration-300 ${megaOpen ? 'rotate-180' : ''}`} />
              </button>

              <div className="absolute left-1/2 top-full z-50 w-[min(940px,calc(100vw-3rem))] -translate-x-1/2 pt-4">
                <AnimatePresence>
                  {megaOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      transition={{ duration: 0.2, ease: 'easeOut' }}
                    >
                      <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
                      <div className="grid grid-cols-2 gap-x-8 gap-y-6 p-7 xl:grid-cols-4">
                        {catList.slice(0, 8).map((cat) => (
                          <div key={cat.id}>
                            <Link
                              to={`/shop?category__parent=${cat.id}`}
                              className="group flex items-center justify-between gap-2 text-[13px] font-bold uppercase tracking-[0.08em] text-ink transition-colors hover:text-primary-600"
                            >
                              <span>{cat.name}</span>
                              <span className="rounded-full bg-bg-alt px-2 py-0.5 text-[10px] font-semibold text-ink-faint">
                                {cat.product_count}
                              </span>
                            </Link>
                            {cat.children?.length > 0 && (
                              <ul className="mt-2.5 space-y-1.5">
                                {cat.children.slice(0, 4).map((child) => (
                                  <li key={child.id}>
                                    <Link
                                      to={`/shop?category=${child.id}`}
                                      className="block truncate text-[13px] text-ink-soft transition-colors hover:text-primary-600"
                                    >
                                      {child.name}
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        ))}
                        {catList.length === 0 && (
                          <div className="col-span-full flex items-center gap-3 text-sm text-ink-faint">
                            <span className="skeleton h-4 w-32" /> Loading categories…
                          </div>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-surface-2 px-7 py-4">
                        <div className="flex flex-wrap gap-2">
                          <Link to="/shop" className="chip hover:border-primary-300 hover:text-primary-600">
                            <HiOutlineSparkles size={13} className="text-luxury-gold" /> All Products
                          </Link>
                          <Link to="/shop?is_featured=true" className="chip hover:border-primary-300 hover:text-primary-600">
                            Featured Edit
                          </Link>
                          <Link to="/shop?is_coming_soon=true" className="chip hover:border-primary-300 hover:text-primary-600">
                            Coming Soon
                          </Link>
                        </div>
                        <Link to="/shop" className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-primary-600 transition-all hover:gap-2.5">
                          Explore the collection <HiOutlineChevronRight size={14} />
                        </Link>
                      </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {links.slice(2).map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className={`nav-link ${isLinkActive(l, location.pathname, location.search) ? 'is-active' : ''}`}
              >
                {l.label}
              </Link>
            ))}
          </div>

          {/* Right: actions */}
          <div className="flex items-center gap-0.5 justify-self-end sm:gap-1">
            <button type="button" onClick={onSearchOpen} className="btn-icon" aria-label="Search products">
              <HiOutlineSearch size={21} />
            </button>

            <Link to="/wishlist" className="btn-icon hidden sm:inline-flex" aria-label={`Wishlist (${wishlistCount})`}>
              <HiOutlineHeart size={21} />
              {wishlistCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-primary-600 px-1 text-[10px] font-bold text-white">
                  {wishlistCount > 9 ? '9+' : wishlistCount}
                </span>
              )}
            </Link>

            <button type="button" onClick={openChat} className="btn-icon" aria-label="Chat with Aria, styling help">
              <HiOutlineChatAlt2 size={21} />
            </button>

            {user ? (
              <div className="relative hidden sm:block" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setDropdownOpen((o) => !o)}
                  className="btn-icon"
                  aria-label="Account menu"
                  aria-expanded={dropdownOpen}
                >
                  <HiOutlineUser size={21} />
                </button>
                <AnimatePresence>
                  {dropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -8, scale: 0.97 }}
                      transition={{ duration: 0.16 }}
                      className="absolute right-0 z-50 mt-3 w-56 origin-top-right overflow-hidden rounded-2xl border border-line bg-surface py-2 shadow-card"
                    >
                      <div className="border-b border-line px-4 py-3">
                        <p className="truncate text-sm font-semibold text-ink">{displayName}</p>
                        <p className="truncate text-xs text-ink-faint">{user?.email}</p>
                      </div>
                      <Link to="/profile" className="flex items-center gap-3 px-4 py-2.5 text-sm text-ink-soft transition-colors hover:bg-surface-2 hover:text-ink">
                        <HiOutlineCog size={17} /> Profile Settings
                      </Link>
                      <Link to="/wishlist" className="flex items-center gap-3 px-4 py-2.5 text-sm text-ink-soft transition-colors hover:bg-surface-2 hover:text-ink">
                        <HiOutlineHeart size={17} /> My Wishlist
                      </Link>
                      {user?.is_admin_user && (
                        <Link to="/admin" className="flex items-center gap-3 px-4 py-2.5 text-sm text-ink-soft transition-colors hover:bg-surface-2 hover:text-ink">
                          <HiOutlineShieldCheck size={17} /> Admin Dashboard
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-red-600 transition-colors hover:bg-red-50 dark:hover:bg-red-950/30"
                      >
                        <HiOutlineLogout size={17} /> Logout
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link to="/login" className="btn-icon hidden sm:inline-flex" aria-label="Account — sign in" title="Sign in">
                <HiOutlineUser size={21} />
              </Link>
            )}

            <button
              type="button"
              onClick={onCartOpen}
              className="btn-icon"
              aria-label={`Open cart (${itemCount} items)`}
            >
              <HiOutlineShoppingBag size={21} />
              {itemCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-primary-600 px-1 text-[10px] font-bold text-white">
                  {itemCount > 9 ? '9+' : itemCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile drawer — portalled so the navbar's backdrop-filter doesn't trap fixed positioning */}
      {createPortal(
        <AnimatePresence>
          {mobileOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileOpen(false)}
                className="fixed inset-0 z-[90] bg-black/45 backdrop-blur-sm lg:hidden"
              />
              <motion.aside
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', damping: 30, stiffness: 300 }}
                className="fixed inset-y-0 left-0 z-[95] flex w-[86%] max-w-sm flex-col overflow-y-auto bg-canvas shadow-card lg:hidden"
                aria-label="Mobile navigation"
              >
                <div className="flex items-center justify-between border-b border-line px-5 py-4">
                  <Logo to="/" size="sm" onClick={() => setMobileOpen(false)} />
                  <button type="button" className="btn-icon" onClick={() => setMobileOpen(false)} aria-label="Close menu">
                    <HiOutlineX size={22} />
                  </button>
                </div>

                <div className="flex-1 space-y-6 px-5 py-5">
                  <nav className="space-y-1">
                    {[...links, { to: '/wishlist', label: 'Wishlist' }, { to: '/order-tracking', label: 'Track Order' }].map((l) => {
                      const active = l.to === '/' ? location.pathname === '/' : location.pathname === l.to
                      return (
                        <Link
                          key={l.to}
                          to={l.to}
                          onClick={() => setMobileOpen(false)}
                          className={`flex items-center justify-between rounded-xl px-4 py-3 text-[12px] font-semibold uppercase tracking-[0.16em] transition-colors ${
                            active ? 'bg-primary-600 text-white' : 'text-ink hover:bg-surface-2'
                          }`}
                        >
                          {l.label}
                          <HiOutlineChevronRight size={15} className="opacity-50" />
                        </Link>
                      )
                    })}
                  </nav>

                  <div>
                    <p className="label">Categories</p>
                    <div className="space-y-1.5">
                      {catList.slice(0, 8).map((cat) => {
                        const expanded = openParent === cat.id
                        return (
                          <div key={cat.id} className="overflow-hidden rounded-xl border border-line bg-surface">
                            <div className="flex items-center">
                              <Link
                                to={`/shop?category__parent=${cat.id}`}
                                onClick={() => setMobileOpen(false)}
                                className="flex-1 px-4 py-2.5 text-sm font-medium text-ink"
                              >
                                {cat.name}
                                <span className="ml-2 text-xs text-ink-faint">{cat.product_count}</span>
                              </Link>
                              {cat.children?.length > 0 && (
                                <button
                                  type="button"
                                  onClick={() => setOpenParent(expanded ? null : cat.id)}
                                  className="px-3 py-2.5 text-ink-faint"
                                  aria-label={`Toggle ${cat.name} subcategories`}
                                >
                                  <HiOutlineChevronDown size={16} className={`transition-transform ${expanded ? 'rotate-180' : ''}`} />
                                </button>
                              )}
                            </div>
                            <AnimatePresence initial={false}>
                              {expanded && (
                                <motion.div
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: 'auto', opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  className="overflow-hidden border-t border-line bg-surface-2"
                                >
                                  {cat.children.map((child) => (
                                    <Link
                                      key={child.id}
                                      to={`/shop?category=${child.id}`}
                                      onClick={() => setMobileOpen(false)}
                                      className="block px-6 py-2 text-[13px] text-ink-soft hover:text-primary-600"
                                    >
                                      {child.name}
                                    </Link>
                                  ))}
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        )
                      })}
                    </div>
                  </div>

                  <div className="rounded-2xl border border-line bg-surface p-4">
                    <ThemePanel />
                  </div>

                  <div className="space-y-2.5">
                    <button
                      type="button"
                      onClick={handleChat}
                      className="flex w-full items-center justify-between rounded-xl bg-primary-600 px-4 py-3 text-sm font-semibold text-white"
                    >
                      <span className="flex items-center gap-2"><HiOutlineSparkles size={16} className="text-luxury-gold" /> Style help with Aria</span>
                      <HiOutlineChevronRight size={15} />
                    </button>
                    <a
                      href="https://wa.me/923416275384"
                      target="_blank"
                      rel="noreferrer"
                      className="flex w-full items-center justify-between rounded-xl border border-line bg-surface px-4 py-3 text-sm font-semibold text-ink"
                    >
                      <span className="flex items-center gap-2"><HiOutlineChatAlt2 size={16} className="text-primary-600" /> WhatsApp us</span>
                      <span className="text-xs font-medium text-ink-faint">+92 341 6275384</span>
                    </a>
                    <div className="flex items-center justify-between rounded-xl bg-bg-alt px-4 py-3 text-xs text-ink-soft">
                      <span className="flex items-center gap-2"><HiOutlineTruck size={16} className="text-primary-600" /> Flat PKR 300 delivery</span>
                    </div>
                  </div>
                </div>

                <div className="border-t border-line p-5">
                  {user ? (
                    <div className="space-y-2">
                      <Link to="/profile" onClick={() => setMobileOpen(false)} className="btn-outline w-full">
                        <HiOutlineUser size={18} /> {displayName}
                      </Link>
                      <Link to="/wishlist" onClick={() => setMobileOpen(false)} className="btn-soft w-full">
                        <HiOutlineHeart size={17} /> My Wishlist ({wishlistCount})
                      </Link>
                      <button type="button" onClick={handleLogout} className="w-full rounded-full py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30">
                        Logout
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-primary !px-4">Sign In</Link>
                      <Link to="/register" onClick={() => setMobileOpen(false)} className="btn-outline !px-4">Register</Link>
                    </div>
                  )}
                </div>
              </motion.aside>
            </>
          )}
        </AnimatePresence>,
        document.body
      )}
    </nav>
  )
}
