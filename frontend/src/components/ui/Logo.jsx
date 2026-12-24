import { Link } from 'react-router-dom'

const SIZES = {
  xs: { box: 'h-8 w-8', title: 'text-lg', sub: 'text-[7px] tracking-[0.24em]', gap: 'gap-2' },
  sm: { box: 'h-10 w-10', title: 'text-xl', sub: 'text-[7.5px] tracking-[0.28em]', gap: 'gap-2.5' },
  md: { box: 'h-11 w-11', title: 'text-[22px]', sub: 'text-[8px] tracking-[0.3em]', gap: 'gap-2.5' },
  lg: { box: 'h-14 w-14', title: 'text-[28px]', sub: 'text-[9px] tracking-[0.3em]', gap: 'gap-3' },
}

/** Just the HR emblem — usable as an app icon / avatar / badge. */
export function LogoMark({ size = 'md', tone = 'auto', className = '' }) {
  const s = SIZES[size] || SIZES.md
  const light = tone === 'light'
  return (
    <span className={`relative grid ${s.box} shrink-0 place-items-center ${className}`} aria-hidden="true">
      <img
        src="/logo-mark.png"
        alt=""
        width="512"
        height="512"
        draggable="false"
        className={`h-full w-full select-none object-contain ${
          light
            ? 'brightness-0 invert opacity-95'
            : 'dark:brightness-0 dark:invert dark:opacity-95'
        }`}
      />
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
      <LogoMark size={size} tone={tone} />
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
