import { Link } from 'react-router-dom'

const SIZES = {
  xs: { box: 'h-8 w-8 rounded-[10px]', mark: 'text-[12px]', title: 'text-lg', sub: 'text-[7px] tracking-[0.24em]', gap: 'gap-2' },
  sm: { box: 'h-10 w-10 rounded-[13px]', mark: 'text-[15px]', title: 'text-xl', sub: 'text-[7.5px] tracking-[0.28em]', gap: 'gap-2.5' },
  md: { box: 'h-11 w-11 rounded-[14px]', mark: 'text-[17px]', title: 'text-[22px]', sub: 'text-[8px] tracking-[0.3em]', gap: 'gap-2.5' },
  lg: { box: 'h-14 w-14 rounded-[18px]', mark: 'text-[22px]', title: 'text-[28px]', sub: 'text-[9px] tracking-[0.3em]', gap: 'gap-3' },
}

/** Just the HR emblem — usable as an app icon / avatar / badge. */
export function LogoMark({ size = 'md', className = '' }) {
  const s = SIZES[size] || SIZES.md
  return (
    <span
      className={`relative grid ${s.box} shrink-0 place-items-center overflow-hidden bg-gradient-to-br from-primary-500 via-primary-600 to-primary-900 text-white shadow-glow ring-1 ring-white/25 ${className}`}
      aria-hidden="true"
    >
      <span className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_28%_18%,rgba(255,255,255,0.38),transparent_58%)]" />
      <span className="pointer-events-none absolute -bottom-2.5 -right-2 h-6 w-6 rounded-full bg-luxury-gold/55 blur-[7px]" />
      <span className={`relative font-serif ${s.mark} font-bold leading-none tracking-[-0.07em]`}>HR</span>
      <span className="absolute right-[18%] top-[16%] h-[3px] w-[3px] rounded-full bg-luxury-gold" />
    </span>
  )
}

/**
 * Full horizontal HR's Hub logo.
 * tone="auto" follows the page theme (for light surfaces); tone="light" is for dark backgrounds.
 */
export default function Logo({
  to = '/',
  tone = 'auto',
  size = 'md',
  showText = true,
  className = '',
  onClick,
}) {
  const s = SIZES[size] || SIZES.md
  const light = tone === 'light'
  const content = (
    <>
      <LogoMark size={size} />
      {showText && (
        <span className={`min-w-0 leading-none ${light ? '' : 'text-ink'}`}>
          <span className={`block whitespace-nowrap font-serif ${s.title} font-bold tracking-tight ${light ? 'text-white' : 'text-ink'}`}>
            HR&rsquo;s <span className={light ? 'text-luxury-gold' : 'text-primary-600 dark:text-primary-400'}>Hub</span>
          </span>
          <span className={`mt-1 block whitespace-nowrap font-bold uppercase ${s.sub} ${light ? 'text-white/45' : 'text-ink-faint'}`}>
            Premium Fashion
          </span>
        </span>
      )}
    </>
  )

  const classes = `group inline-flex items-center ${s.gap} ${className}`

  if (!to) return <span className={classes}>{content}</span>

  return (
    <Link to={to} onClick={onClick} className={classes} aria-label="HR's Hub — Home">
      {content}
    </Link>
  )
}
