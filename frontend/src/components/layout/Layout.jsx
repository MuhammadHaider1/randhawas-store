import { useState, useCallback } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { motion, useScroll, useSpring } from 'framer-motion'
import AnnouncementBar from './AnnouncementBar'
import Navbar from './Navbar'
import Footer from './Footer'
import CartDrawer from './CartDrawer'
import SearchOverlay from '../ui/SearchOverlay'
import ChatBot from '../chat/ChatBot'

export default function Layout() {
  const [cartOpen, setCartOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const location = useLocation()
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 })

  const openCart = useCallback(() => setCartOpen(true), [])
  const closeCart = useCallback(() => setCartOpen(false), [])
  const openSearch = useCallback(() => setSearchOpen(true), [])
  const closeSearch = useCallback(() => setSearchOpen(false), [])

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      {/* Reading progress bar */}
      <motion.div
        style={{ scaleX: progress }}
        className="fixed inset-x-0 top-0 z-[100] h-[3px] origin-left bg-gradient-to-r from-primary-500 via-luxury-gold to-primary-500"
        aria-hidden="true"
      />

      <header className="sticky top-0 z-50">
        <AnnouncementBar />
        <Navbar onCartOpen={openCart} onSearchOpen={openSearch} />
      </header>

      <motion.main
        key={location.pathname}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="flex-1"
      >
        <Outlet />
      </motion.main>

      <Footer />

      <CartDrawer isOpen={cartOpen} onClose={closeCart} />
      <SearchOverlay open={searchOpen} onClose={closeSearch} />
      <ChatBot />
    </div>
  )
}
