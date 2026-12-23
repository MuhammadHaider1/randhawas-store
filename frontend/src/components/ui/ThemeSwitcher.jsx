import { motion, AnimatePresence } from 'framer-motion'
import { HiOutlineMoon, HiOutlineSun } from 'react-icons/hi'
import { useTheme } from '../../context/ThemeContext'

/** Compact mode toggle used in the mobile navigation drawer. */
export function ThemePanel() {
  const { dark, setDarkMode } = useTheme()

  return (
    <div>
      <p className="label !mb-2.5">Appearance</p>
      <div className="grid grid-cols-2 gap-2 rounded-2xl border border-line bg-surface p-1.5">
        {[
          { id: false, label: 'Light', icon: HiOutlineSun },
          { id: true, label: 'Dark', icon: HiOutlineMoon },
        ].map(({ id, label, icon: Icon }) => {
          const active = dark === id
          return (
            <button
              key={label}
              type="button"
              onClick={() => setDarkMode(id)}
              className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all duration-300 ${
                active
                  ? 'bg-primary-600 text-white shadow-soft'
                  : 'text-ink-soft hover:text-ink'
              }`}
              aria-pressed={active}
            >
              <Icon size={17} /> {label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

/** Small sun/moon switch for dark footers. */
export default function ThemeSwitcher({ tone = 'light' } = {}) {
  const { dark, toggle } = useTheme()
  const base = tone === 'light'
    ? 'text-white/55 hover:text-luxury-gold'
    : 'text-ink-soft hover:text-primary-600'

  return (
    <button
      type="button"
      onClick={toggle}
      className={`inline-flex items-center gap-2 rounded-full px-2 py-1 text-xs font-medium transition-colors duration-300 ${base}`}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={dark ? 'moon' : 'sun'}
          initial={{ opacity: 0, rotate: -60, scale: 0.7 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          exit={{ opacity: 0, rotate: 60, scale: 0.7 }}
          transition={{ duration: 0.2 }}
          className="grid place-items-center"
        >
          {dark ? <HiOutlineMoon size={15} /> : <HiOutlineSun size={15} />}
        </motion.span>
      </AnimatePresence>
      {dark ? 'Dark' : 'Light'} mode
    </button>
  )
}
