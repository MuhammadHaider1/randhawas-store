import { createContext, useContext, useState, useEffect, useCallback } from 'react'

const ThemeContext = createContext(null)

/** Warm Editorial Luxury — single signature Burgundy accent. */
export const ACCENTS = [
  { id: 'burgundy', label: 'Burgundy', swatch: '#6E1D2C', soft: '#C4A47C' },
]

const ACCENT_IDS = ACCENTS.map((a) => a.id)

function getInitialDark() {
  try {
    // Light editorial is the default; respect an explicit saved dark preference.
    return localStorage.getItem('theme') === 'dark'
  } catch {
    return false
  }
}

function getInitialAccent() {
  try {
    const saved = localStorage.getItem('hrs_accent')
    return ACCENT_IDS.includes(saved) ? saved : 'burgundy'
  } catch {
    return 'burgundy'
  }
}

export function ThemeProvider({ children }) {
  const [dark, setDark] = useState(getInitialDark)
  const [accent, setAccentState] = useState(getInitialAccent)

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', dark)
    // Keep the original 'theme' key so existing saved preferences keep working.
    try { localStorage.setItem('theme', dark ? 'dark' : 'light') } catch { /* ignore */ }
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', dark ? '#181412' : '#6E1D2C')
  }, [dark])

  useEffect(() => {
    const root = document.documentElement
    root.dataset.accent = accent
    try { localStorage.setItem('hrs_accent', accent) } catch { /* ignore */ }
  }, [accent])

  const toggle = useCallback(() => setDark((prev) => !prev), [])
  const setDarkMode = useCallback((value) => setDark(!!value), [])
  const setAccent = useCallback((value) => {
    if (ACCENT_IDS.includes(value)) setAccentState(value)
  }, [])

  return (
    <ThemeContext.Provider value={{ dark, toggle, setDarkMode, accent, setAccent, accents: ACCENTS }}>
      {children}
    </ThemeContext.Provider>
  )
}

export const useTheme = () => {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider')
  return ctx
}
