import { useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useSelector } from 'react-redux'
import {
  HiOutlineMail, HiOutlinePhone, HiOutlineLocationMarker, HiOutlinePaperAirplane,
  HiOutlineHeart, HiOutlineShieldCheck, HiOutlineChatAlt2, HiOutlineArrowRight,
} from 'react-icons/hi'
import Logo from '../ui/Logo'
import ThemeSwitcher from '../ui/ThemeSwitcher'

const shopLinks = [
  { to: '/shop', label: 'All Products' },
  { to: '/shop?is_featured=true', label: 'Featured Edit' },
  { to: '/shop?ordering=-created_at', label: 'New Arrivals' },
  { to: '/shop?is_coming_soon=true', label: 'Coming Soon' },
  { to: '/about', label: 'About Us' },
  { to: '/journey', label: 'Our Journey' },
  { to: '/blog', label: 'Style Journal' },
]

const helpLinks = [
  { to: '/order-tracking', label: 'Track Your Order' },
  { to: '/wishlist', label: 'My Wishlist' },
  { to: '/cart', label: 'Shopping Bag' },
  { to: '/login', label: 'Sign In / Register' },
]

const payments = ['EasyPaisa', 'JazzCash', 'NayaPay', 'Bank Transfer']

export default function Footer() {
  const { categories } = useSelector((s) => s.products)
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)
  const catList = Array.isArray(categories) ? categories : []

  const handleSubscribe = (e) => {
    e.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      toast.error('Please enter a valid email address')
      return
    }
    setSubscribed(true)
    setEmail('')
    toast.success('You are on the list! Thank you for subscribing.')
  }

  return (
    <footer className="relative overflow-hidden bg-[#1C1917] text-[#FAF7F2]">
      {/* warm ambient glow */}
      <div className="pointer-events-none absolute -left-32 top-0 h-96 w-96 rounded-full bg-primary-600/25 blur-[120px]" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-luxury-gold/15 blur-[120px]" />
      <div className="pointer-events-none absolute inset-0 bg-noise opacity-[0.035]" />

      <div className="relative mx-auto max-w-7xl px-4 pb-10 pt-16 sm:px-6 lg:px-8 lg:pt-20">
        {/* Newsletter band */}
        <div className="mb-14 flex flex-col gap-6 rounded-[2rem] border border-white/10 bg-white/[0.04] p-7 backdrop-blur-sm md:flex-row md:items-center md:justify-between lg:p-9">
          <div className="max-w-lg">
            <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-luxury-gold">Stay in the loop</p>
            <h3 className="mt-2 font-serif text-2xl font-semibold text-white sm:text-3xl">
              New arrivals, private edits &amp; offers
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-white/60">
              Join the HR&rsquo;s Hub list for first looks at our latest curated pieces.
            </p>
          </div>
          <form onSubmit={handleSubscribe} className="flex w-full max-w-md flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <HiOutlineMail className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={18} />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email address"
                aria-label="Email address for newsletter"
                className="w-full rounded-full border border-white/15 bg-white/[0.06] py-3.5 pl-11 pr-4 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-luxury-gold focus:ring-4 focus:ring-luxury-gold/15"
              />
            </div>
            <button type="submit" className="btn-gold shrink-0 !py-3.5">
              {subscribed ? 'Subscribed' : 'Subscribe'} <HiOutlinePaperAirplane className="rotate-90" size={16} />
            </button>
          </form>
        </div>

        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Brand */}
          <div className="lg:col-span-4">
            <Logo tone="light" size="md" />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/60">
              Randhawa&rsquo;s Store — curated women&rsquo;s fashion from elegant heels and handbags to
              handcrafted bangles, hijabs, suits, jewelry, and beauty essentials. Designed for the
              confident, modern woman.
            </p>
            <div className="mt-6 space-y-3 text-sm">
              <a href="https://wa.me/923416275384" target="_blank" rel="noreferrer" className="footer-link">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-white/[0.06] text-luxury-gold"><HiOutlineChatAlt2 size={16} /></span>
                +92 341 6275384 (WhatsApp)
              </a>
              <a href="mailto:hirarandhawa660@gmail.com" className="footer-link">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-white/[0.06] text-luxury-gold"><HiOutlineMail size={16} /></span>
                hirarandhawa660@gmail.com
              </a>
              <p className="footer-link !translate-x-0 !cursor-default">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-white/[0.06] text-luxury-gold"><HiOutlineLocationMarker size={16} /></span>
                Pakistan — delivering nationwide
              </p>
            </div>
          </div>

          {/* Explore */}
          <div className="lg:col-span-2">
            <h4 className="font-serif text-lg font-semibold text-white">Explore</h4>
            <ul className="mt-5 space-y-3">
              {shopLinks.map((l) => (
                <li key={l.label}><Link to={l.to} className="footer-link">{l.label}</Link></li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div className="lg:col-span-3">
            <h4 className="font-serif text-lg font-semibold text-white">Categories</h4>
            <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 lg:grid-cols-1">
              {catList.slice(0, 6).map((cat) => (
                <li key={cat.id}>
                  <Link to={`/shop?category__parent=${cat.id}`} className="footer-link">
                    {cat.name}
                    {cat.product_count > 0 && <span className="text-[11px] text-white/35">({cat.product_count})</span>}
                  </Link>
                </li>
              ))}
              {catList.length > 6 && (
                <li>
                  <Link to="/shop" className="footer-link text-luxury-gold">View all categories <HiOutlineArrowRight size={14} /></Link>
                </li>
              )}
            </ul>
          </div>

          {/* Help */}
          <div className="lg:col-span-3">
            <h4 className="font-serif text-lg font-semibold text-white">Customer Care</h4>
            <ul className="mt-5 space-y-3">
              {helpLinks.map((l) => (
                <li key={l.label}><Link to={l.to} className="footer-link">{l.label}</Link></li>
              ))}
            </ul>
            <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              <p className="flex items-center gap-2 text-xs font-semibold text-white"><HiOutlineShieldCheck className="text-luxury-gold" size={17} /> Simple &amp; secure ordering</p>
              <p className="mt-1.5 text-xs leading-relaxed text-white/55">
                50% advance via EasyPaisa / JazzCash / Bank Transfer, remaining 50% on delivery.
              </p>
            </div>
          </div>
        </div>

        {/* Payments */}
        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/40">We accept</span>
            {payments.map((p) => (
              <span key={p} className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-[11px] font-semibold text-white/70">
                {p}
              </span>
            ))}
          </div>
          <a href="https://wa.me/923416275384" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-xs font-semibold text-luxury-gold hover:text-luxury-gold-soft transition-colors">
            <HiOutlinePhone size={15} /> Need help? Chat on WhatsApp
          </a>
        </div>
      </div>

        <div className="relative border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-5 text-xs text-white/45 sm:flex-row sm:px-6 lg:px-8">
          <p>&copy; {new Date().getFullYear()} HR&rsquo;s Hub · Randhawa&rsquo;s Store. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <p className="flex items-center gap-1.5">
              Crafted with <HiOutlineHeart className="text-luxury-gold" size={15} /> for fashion lovers in Pakistan
            </p>
            <ThemeSwitcher tone="light" />
          </div>
        </div>
      </div>
    </footer>
  )
}
