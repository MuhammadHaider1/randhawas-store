import { useId } from 'react'

/**
 * Cute 3D-style panda mascot used by the chat assistant launcher and avatars.
 * Rendered as an inline SVG so it stays crisp at every size and needs no asset.
 */
export default function PandaMascot({ className = '' }) {
  const uid = useId().replace(/:/g, '')
  const id = (name) => `${uid}-${name}`

  return (
    <svg
      viewBox="0 0 160 160"
      className={className}
      role="img"
      aria-label="Aria panda assistant"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <radialGradient id={id('face')} cx="36%" cy="28%" r="80%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="55%" stopColor="#FCF8F1" />
          <stop offset="100%" stopColor="#E4D7C4" />
        </radialGradient>
        <radialGradient id={id('muzzle')} cx="42%" cy="30%" r="78%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="72%" stopColor="#F8F2E8" />
          <stop offset="100%" stopColor="#E9DDCC" />
        </radialGradient>
        <linearGradient id={id('ear')} x1="15%" y1="10%" x2="85%" y2="95%">
          <stop offset="0%" stopColor="#59514C" />
          <stop offset="42%" stopColor="#2D2724" />
          <stop offset="100%" stopColor="#151211" />
        </linearGradient>
        <radialGradient id={id('patch')} cx="35%" cy="26%" r="82%">
          <stop offset="0%" stopColor="#4A423E" />
          <stop offset="52%" stopColor="#272220" />
          <stop offset="100%" stopColor="#151211" />
        </radialGradient>
        <radialGradient id={id('nose')} cx="35%" cy="25%" r="80%">
          <stop offset="0%" stopColor="#615852" />
          <stop offset="45%" stopColor="#2B2421" />
          <stop offset="100%" stopColor="#120F0E" />
        </radialGradient>
        <radialGradient id={id('iris')} cx="38%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#7A5A43" />
          <stop offset="48%" stopColor="#3B2A20" />
          <stop offset="100%" stopColor="#17100C" />
        </radialGradient>
        <radialGradient id={id('blush')} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F39B98" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#F39B98" stopOpacity="0" />
        </radialGradient>
        <filter id={id('soft')} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="3.2" />
        </filter>
        <filter id={id('shadow')} x="-30%" y="-30%" width="160%" height="170%">
          <feDropShadow dx="0" dy="5" stdDeviation="4.5" floodColor="#1C1917" floodOpacity="0.28" />
        </filter>
        <filter id={id('earShadow')} x="-40%" y="-40%" width="180%" height="190%">
          <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#1C1917" floodOpacity="0.22" />
        </filter>
      </defs>

      {/* Ears */}
      <g filter={`url(#${id('earShadow')})`}>
        <circle cx="41" cy="38" r="25" fill={`url(#${id('ear')})`} />
        <circle cx="119" cy="38" r="25" fill={`url(#${id('ear')})`} />
      </g>
      <ellipse cx="39" cy="34" rx="11" ry="9" fill="#6F645D" opacity="0.55" filter={`url(#${id('soft')})`} />
      <ellipse cx="117" cy="34" rx="11" ry="9" fill="#6F645D" opacity="0.55" filter={`url(#${id('soft')})`} />
      <ellipse cx="42" cy="41" rx="12" ry="10.5" fill="#3F3834" />
      <ellipse cx="118" cy="41" rx="12" ry="10.5" fill="#3F3834" />

      {/* Head */}
      <g filter={`url(#${id('shadow')})`}>
        <ellipse cx="80" cy="84" rx="57" ry="53" fill={`url(#${id('face')})`} />
      </g>

      {/* Glossy top highlight */}
      <ellipse cx="61" cy="45" rx="28" ry="12" fill="#FFFFFF" opacity="0.62" filter={`url(#${id('soft')})`} />
      <ellipse cx="108" cy="122" rx="30" ry="8" fill="#D8C8B2" opacity="0.28" filter={`url(#${id('soft')})`} />

      {/* Eye patches */}
      <ellipse cx="54" cy="81" rx="23" ry="26" transform="rotate(-17 54 81)" fill={`url(#${id('patch')})`} />
      <ellipse cx="106" cy="81" rx="23" ry="26" transform="rotate(17 106 81)" fill={`url(#${id('patch')})`} />

      {/* Cheek blush */}
      <ellipse cx="36" cy="104" rx="14" ry="9" fill={`url(#${id('blush')})`} />
      <ellipse cx="124" cy="104" rx="14" ry="9" fill={`url(#${id('blush')})`} />

      {/* Eyes */}
      <g>
        <ellipse cx="56" cy="80" rx="10" ry="12" fill="#F9F2E8" />
        <ellipse cx="57.5" cy="80.5" rx="7.3" ry="9.2" fill={`url(#${id('iris')})`} />
        <ellipse cx="57.5" cy="81" rx="4" ry="6" fill="#120C09" />
        <circle cx="54.1" cy="76.2" r="2.6" fill="#FFFFFF" />
        <circle cx="61" cy="85.7" r="1.25" fill="#FFFFFF" opacity="0.75" />
      </g>
      <g>
        <ellipse cx="104" cy="80" rx="10" ry="12" fill="#F9F2E8" />
        <ellipse cx="102.5" cy="80.5" rx="7.3" ry="9.2" fill={`url(#${id('iris')})`} />
        <ellipse cx="102.5" cy="81" rx="4" ry="6" fill="#120C09" />
        <circle cx="99.1" cy="76.2" r="2.6" fill="#FFFFFF" />
        <circle cx="106" cy="85.7" r="1.25" fill="#FFFFFF" opacity="0.75" />
      </g>

      {/* Muzzle */}
      <ellipse cx="80" cy="104" rx="24" ry="18.5" fill={`url(#${id('muzzle')})`} />
      <ellipse cx="80" cy="102" rx="20" ry="12" fill="#FFFFFF" opacity="0.35" filter={`url(#${id('soft')})`} />

      {/* Nose */}
      <path
        d="M70.5 95.5 C73 91.8 87 91.8 89.5 95.5 C88.7 100.5 84.4 104 80 105.2 C75.6 104 71.3 100.5 70.5 95.5 Z"
        fill={`url(#${id('nose')})`}
      />
      <ellipse cx="76" cy="94.7" rx="4" ry="1.9" fill="#FFFFFF" opacity="0.52" />

      {/* Little smile */}
      <path
        d="M80 105.2 C80 110.4 74.2 113.1 69.4 111.2"
        fill="none"
        stroke="#3A312D"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M80 105.2 C80 110.4 85.8 113.1 90.6 111.2"
        fill="none"
        stroke="#3A312D"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </svg>
  )
}
