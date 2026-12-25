import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import {
  HiOutlineX, HiOutlinePaperAirplane,
  HiOutlineRefresh, HiOutlineShoppingBag, HiOutlineArrowRight, HiOutlineLightningBolt,
} from 'react-icons/hi'
import { respondToMessage } from '../../utils/chatEngine'
import PandaMascot from '../ui/PandaMascot'
import { addToCart, getProductStock, getProductQuantityInCart } from '../../store/cartSlice'

const WELCOME = {
  id: 'welcome',
  role: 'bot',
  text: "Hi, I’m Aria — your personal style assistant at HR’s Hub! ✨\nI can help you discover pieces, check shipping & payment info, or track your order. What can I do for you?",
  quickReplies: ['✨ Featured picks', 'Track my order', 'Shipping & payment', 'Help me choose'],
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

function ProductSuggestion({ product, onAdd }) {
  const price = Number(product.discount_price || product.price)
  const oldPrice = Number(product.price)
  const coming = product.is_coming_soon
  const stock = getProductStock(product)
  const soldOut = product.is_in_stock === false || (stock !== null && stock <= 0)

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface-2 p-2">
      <Link
        to={`/shop/${product.slug}`}
        className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-line/50"
        aria-label={product.name}
      >
        {product.primary_image ? (
          <img src={product.primary_image} alt={product.name} className="h-full w-full object-cover" loading="lazy" />
        ) : (
          <span className="grid h-full w-full place-items-center text-[10px] text-ink-faint">No img</span>
        )}
      </Link>
      <div className="min-w-0 flex-1">
        <Link to={`/shop/${product.slug}`} className="line-clamp-2 text-xs font-semibold leading-snug text-ink transition-colors hover:text-primary-600">
          {product.name}
        </Link>
        <div className="mt-1 flex items-center gap-1.5">
          <span className="text-xs font-bold text-primary-600 dark:text-primary-400">PKR {price.toLocaleString('en-PK')}</span>
          {product.has_discount && oldPrice > price && (
            <span className="text-[10px] text-ink-faint line-through">PKR {oldPrice.toLocaleString('en-PK')}</span>
          )}
          {coming && <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[9px] font-bold uppercase text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">Soon</span>}
        </div>
      </div>
      <div className="flex shrink-0 flex-col items-center gap-1">
        <Link
          to={`/shop/${product.slug}`}
          className="rounded-full border border-line bg-surface px-2.5 py-1 text-[10px] font-semibold text-ink-soft transition-colors hover:border-primary-300 hover:text-primary-600"
        >
          View
        </Link>
        {!coming && !soldOut && (
          <button
            type="button"
            onClick={() => onAdd(product)}
            className="grid h-7 w-7 place-items-center rounded-full bg-primary-600 text-white transition-transform hover:scale-105 active:scale-95"
            aria-label={`Add ${product.name} to bag`}
            title="Add to bag"
          >
            <HiOutlineShoppingBag size={14} />
          </button>
        )}
      </div>
    </div>
  )
}

export default function ChatBot() {
  const dispatch = useDispatch()
  const cartItems = useSelector((s) => s.cart.items)
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([WELCOME])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const scrollRef = useRef(null)
  const inputRef = useRef(null)
  const endRef = useRef(null)

  // Allow any page (e.g. navbar chat icon) to open the assistant.
  useEffect(() => {
    const openChat = () => setOpen(true)
    window.addEventListener('hrs:open-chat', openChat)
    return () => window.removeEventListener('hrs:open-chat', openChat)
  }, [])

  useEffect(() => {
    if (open) {
      const t = setTimeout(() => inputRef.current?.focus(), 220)
      return () => clearTimeout(t)
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  useEffect(() => {
    if (!open) return
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, typing, open])

  const send = async (raw) => {
    const text = (raw ?? input).trim()
    if (!text || typing) return

    setInput('')
    setMessages((prev) => [
      ...prev.map((m) => (m.quickReplies ? { ...m, quickReplies: undefined } : m)),
      { id: uid(), role: 'user', text },
    ])
    setTyping(true)

    try {
      const [reply] = await Promise.all([respondToMessage(text), sleep(520)])
      setMessages((prev) => [...prev, { id: uid(), role: 'bot', ...reply }])
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: uid(),
          role: 'bot',
          text: 'Oops — I couldn’t reach the store just now. Please check your connection or message us on WhatsApp at +92 341 6275384.',
          quickReplies: ['Track my order', 'Shipping & payment'],
        },
      ])
    } finally {
      setTyping(false)
    }
  }

  const handleAdd = (product) => {
    const stock = getProductStock(product)
    const inCartQty = getProductQuantityInCart(cartItems, product.id)
    if (stock !== null && inCartQty + 1 > stock) {
      toast.error(inCartQty > 0
        ? `Only ${stock} in stock — you already have ${inCartQty} in your bag.`
        : `${product.name} is out of stock.`)
      return
    }
    dispatch(addToCart({ product, quantity: 1 }))
    toast.success(`${product.name} added to bag!`)
  }

  const lastIndex = messages.length - 1

  const headerBadge = useMemo(() => (
    <span className="flex items-center gap-1.5 text-[11px] text-white/80">
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-75" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
      </span>
      Online now · replies instantly
    </span>
  ), [])

  return (
    <>
      {/* Launcher */}
      <div className="fixed bottom-5 right-4 z-[70] flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="group relative grid h-16 w-16 place-items-center rounded-full border border-luxury-gold/35 bg-gradient-to-br from-[#FFFDF9] via-[#F7EFE5] to-[#E7D8C4] shadow-card ring-2 ring-white/80 transition-all duration-300 hover:-translate-y-1 hover:scale-105 hover:shadow-glow active:scale-95"
          aria-label={open ? 'Close chat assistant' : 'Open styling help — chat with Aria'}
          aria-expanded={open}
        >
          {/* Gentle hover tooltip */}
          <span
            className="pointer-events-none absolute right-full top-1/2 mr-3 hidden -translate-y-1/2 translate-x-1 whitespace-nowrap rounded-full bg-[#1C1917] px-3.5 py-1.5 text-[11px] font-semibold tracking-wide text-[#FAF7F2] opacity-0 shadow-card transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 sm:block"
            aria-hidden="true"
          >
            {open ? 'Close chat' : 'Chat with Aria'}
          </span>
          <PandaMascot className="h-[54px] w-[54px] transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-105" />
          {open ? (
            <span className="absolute -right-0.5 -top-0.5 grid h-5 w-5 place-items-center rounded-full border-2 border-white bg-primary-600 text-white shadow-soft" aria-hidden="true">
              <HiOutlineX size={11} strokeWidth={2.6} />
            </span>
          ) : (
            <span className="absolute bottom-1 right-1 h-3 w-3 rounded-full border-2 border-white bg-emerald-400 shadow-sm" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Chat panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.95 }}
            transition={{ type: 'spring', damping: 26, stiffness: 300 }}
            className="fixed inset-x-3 bottom-[5.25rem] z-[70] flex h-[min(70vh,620px)] flex-col overflow-hidden rounded-[1.75rem] border border-line bg-surface shadow-card sm:inset-x-auto sm:bottom-[5.75rem] sm:right-6 sm:h-[600px] sm:w-[400px]"
            role="dialog"
            aria-label="Chat with Aria, your style assistant"
          >
            {/* Header */}
            <div className="relative shrink-0 overflow-hidden bg-gradient-to-r from-primary-800 via-primary-600 to-primary-500 px-4 py-4 text-white">
              <div className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
              <div className="pointer-events-none absolute -bottom-12 left-10 h-24 w-24 rounded-full bg-luxury-gold/25 blur-2xl" />
              <div className="relative flex items-center gap-3">
                <div className="relative grid h-11 w-11 shrink-0 place-items-center overflow-visible rounded-full bg-gradient-to-br from-[#FFFDF9] to-[#EADCC8] shadow-soft ring-2 ring-white/50">
                  <PandaMascot className="h-10 w-10" />
                  <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-primary-600 bg-emerald-400" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 font-serif text-lg font-semibold leading-none">
                    Aria <HiOutlineLightningBolt size={15} className="text-luxury-gold-soft" />
                  </p>
                  <div className="mt-1.5">{headerBadge}</div>
                </div>
                <button
                  type="button"
                  onClick={() => { setMessages([WELCOME]); setTyping(false) }}
                  className="grid h-9 w-9 place-items-center rounded-full text-white/85 transition-colors hover:bg-white/15 hover:text-white"
                  aria-label="Reset conversation"
                  title="New chat"
                >
                  <HiOutlineRefresh size={19} />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="grid h-9 w-9 place-items-center rounded-full text-white/85 transition-colors hover:bg-white/15 hover:text-white"
                  aria-label="Close chat"
                >
                  <HiOutlineX size={21} />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto bg-surface-2/60 px-3.5 py-4">
              {messages.map((msg, idx) => {
                const isBot = msg.role === 'bot'
                const isLast = idx === lastIndex
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22 }}
                    className={`flex items-end gap-2 ${isBot ? 'justify-start' : 'justify-end'}`}
                  >
                    {isBot && (
                      <span className="grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-full bg-gradient-to-br from-[#FFFDF9] to-[#EADCC8] shadow-soft ring-1 ring-white/70" aria-hidden="true">
                        <PandaMascot className="h-8 w-8" />
                      </span>
                    )}
                    <div className={`min-w-0 max-w-[84%] ${isBot ? '' : 'max-w-[80%]'}`}>
                      <div
                        className={`px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-line ${
                          isBot
                            ? 'rounded-2xl rounded-bl-md border border-line bg-surface text-ink shadow-soft'
                            : 'rounded-2xl rounded-br-md bg-primary-600 text-white shadow-glow'
                        }`}
                      >
                        {msg.text}
                      </div>

                      {msg.products?.length > 0 && (
                        <div className="mt-2 space-y-2">
                          {msg.products.map((p) => (
                            <ProductSuggestion key={p.id} product={p} onAdd={handleAdd} />
                          ))}
                        </div>
                      )}

                      {msg.link && (
                        <div className="mt-2">
                          {msg.link.external ? (
                            <a
                              href={msg.link.to}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-full border border-primary-200 bg-primary-50 px-3.5 py-1.5 text-xs font-semibold text-primary-700 transition-colors hover:bg-primary-100 dark:border-primary-900 dark:bg-primary-950/50 dark:text-primary-300"
                            >
                              {msg.link.label} <HiOutlineArrowRight size={13} />
                            </a>
                          ) : (
                            <Link
                              to={msg.link.to}
                              onClick={() => setOpen(false)}
                              className="inline-flex items-center gap-1.5 rounded-full border border-primary-200 bg-primary-50 px-3.5 py-1.5 text-xs font-semibold text-primary-700 transition-colors hover:bg-primary-100 dark:border-primary-900 dark:bg-primary-950/50 dark:text-primary-300"
                            >
                              {msg.link.label} <HiOutlineArrowRight size={13} />
                            </Link>
                          )}
                        </div>
                      )}

                      {isBot && isLast && !typing && msg.quickReplies?.length > 0 && (
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {msg.quickReplies.map((chip) => (
                            <button
                              key={chip}
                              type="button"
                              onClick={() => send(chip)}
                              className="rounded-full border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-[11.5px] font-semibold text-primary-700 transition-all hover:-translate-y-0.5 hover:bg-primary-100 dark:border-primary-900 dark:bg-primary-950/50 dark:text-primary-300 dark:hover:bg-primary-900/50"
                            >
                              {chip}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                )
              })}

              {typing && (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex items-end gap-2">
                  <span className="grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-full bg-gradient-to-br from-[#FFFDF9] to-[#EADCC8] shadow-soft ring-1 ring-white/70" aria-hidden="true">
                    <PandaMascot className="h-8 w-8" />
                  </span>
                  <div className="flex items-center gap-1 rounded-2xl rounded-bl-md border border-line bg-surface px-4 py-3 shadow-soft">
                    {[0, 1, 2].map((i) => (
                      <span
                        key={i}
                        className="h-1.5 w-1.5 rounded-full bg-primary-500 animate-bounce-soft"
                        style={{ animationDelay: `${i * 0.14}s` }}
                      />
                    ))}
                  </div>
                </motion.div>
              )}
              <div ref={endRef} />
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => { e.preventDefault(); send() }}
              className="shrink-0 border-t border-line bg-surface px-3 py-3"
            >
              <div className="flex items-center gap-2 rounded-2xl border border-line bg-surface-2 py-1.5 pl-4 pr-1.5 transition-all focus-within:border-primary-400 focus-within:ring-4 focus-within:ring-primary-500/15">
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about styles, orders, shipping…"
                  aria-label="Message Aria"
                  className="min-w-0 flex-1 bg-transparent py-2 text-[13px] text-ink placeholder:text-ink-faint outline-none"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || typing}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary-600 text-white transition-all hover:bg-primary-700 disabled:opacity-40"
                  aria-label="Send message"
                >
                  <HiOutlinePaperAirplane size={17} className="rotate-90" />
                </button>
              </div>
              <p className="mt-2 text-center text-[10px] text-ink-faint">
                Powered by HR&rsquo;s Hub · live product &amp; order data
              </p>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
