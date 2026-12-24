import { HiEye, HiEyeOff } from 'react-icons/hi'

/** Accessible show/hide password toggle for inputs with right padding. */
export default function PasswordToggle({ visible, onToggle, className = '' }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      onMouseDown={(e) => e.preventDefault()}
      aria-label={visible ? 'Hide password' : 'Show password'}
      aria-pressed={visible}
      title={visible ? 'Hide password' : 'Show password'}
      className={`absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-ink-faint transition-colors hover:bg-surface-2 hover:text-primary-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 dark:hover:text-primary-300 ${className}`}
    >
      {visible ? <HiEyeOff size={18} /> : <HiEye size={18} />}
    </button>
  )
}
