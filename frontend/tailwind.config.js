/** @type {import('tailwindcss').Config} */

// Every `primary-*` and semantic color is driven by CSS variables so the
// accent themes (Rose / Emerald / Sapphire / Amber) and dark mode can switch
// instantly without rebuilding Tailwind classes.
const v = (name) => `rgb(var(${name}) / <alpha-value>)`

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50: v('--c-primary-50'),
          100: v('--c-primary-100'),
          200: v('--c-primary-200'),
          300: v('--c-primary-300'),
          400: v('--c-primary-400'),
          500: v('--c-primary-500'),
          600: v('--c-primary-600'),
          700: v('--c-primary-700'),
          800: v('--c-primary-800'),
          900: v('--c-primary-900'),
          950: v('--c-primary-950'),
        },
        luxury: {
          gold: '#C4A47C',
          'gold-soft': '#E0CDB2',
          'gold-deep': '#A8875F',
          beige: '#F3ECE1',
          dark: '#1C1917',
          charcoal: '#2A2522',
          cream: '#FAF7F2',
        },
        canvas: v('--bg'),
        alt: v('--bg-alt'),
        surface: v('--surface'),
        'surface-2': v('--surface-2'),
        ink: v('--ink'),
        'ink-soft': v('--ink-soft'),
        'ink-faint': v('--ink-faint'),
        line: v('--line'),
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', '"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 2px 18px -6px rgb(28 25 23 / 0.08)',
        card: '0 22px 50px -24px rgb(28 25 23 / 0.22)',
        glow: '0 14px 36px -14px rgb(110 29 44 / 0.45)',
        'glow-gold': '0 14px 36px -14px rgb(196 164 124 / 0.55)',
      },
      borderRadius: {
        '4xl': '2rem',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0) rotate(0deg)' },
          '50%': { transform: 'translateY(-9px) rotate(1.2deg)' },
        },
        blob: {
          '0%, 100%': { transform: 'translate(0, 0) scale(1)' },
          '33%': { transform: 'translate(24px, -18px) scale(1.06)' },
          '66%': { transform: 'translate(-18px, 14px) scale(0.96)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(18px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseRing: {
          '0%': { transform: 'scale(0.9)', opacity: '0.65' },
          '100%': { transform: 'scale(1.75)', opacity: '0' },
        },
        bounceSoft: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-4px)' },
        },
        wiggle: {
          '0%, 100%': { transform: 'rotate(-6deg)' },
          '50%': { transform: 'rotate(6deg)' },
        },
      },
      animation: {
        marquee: 'marquee 48s linear infinite',
        float: 'float 6s ease-in-out infinite',
        'float-slow': 'floatSlow 9s ease-in-out infinite',
        blob: 'blob 16s ease-in-out infinite',
        shimmer: 'shimmer 1.6s infinite',
        'spin-slow': 'spin 28s linear infinite',
        'fade-up': 'fadeUp 0.6s cubic-bezier(0.22, 1, 0.36, 1) both',
        'pulse-ring': 'pulseRing 2.2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-soft': 'bounceSoft 1.4s ease-in-out infinite',
        wiggle: 'wiggle 0.8s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
