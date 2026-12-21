import { useId } from 'react'

type LogoProps = Omit<React.ComponentProps<'svg'>, 'viewBox' | 'fill'>

/**
 * ML Explainer mark: a ball rolling down a loss curve (gradient descent).
 * The tile uses `currentColor`; the curve and ball are cut out of it, so the
 * mark works on any background in light and dark themes.
 */
export function Logo(props: LogoProps) {
  const maskId = useId()
  return (
    <svg viewBox="0 0 64 64" fill="none" {...props}>
      <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="64">
        <rect width="64" height="64" fill="#fff" />
        <path d="M8 16C14 42 26 50 56 50" stroke="#000" strokeWidth="7" strokeLinecap="round" />
        <circle cx="26" cy="24" r="9" fill="#000" stroke="#fff" strokeWidth="3.5" />
      </mask>
      <rect width="64" height="64" rx="15" fill="currentColor" mask={`url(#${maskId})`} />
    </svg>
  )
}
