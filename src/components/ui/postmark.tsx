import { useId } from 'react'

type PostmarkProps = Omit<React.ComponentProps<'svg'>, 'viewBox'>

/** Round cancellation mark for finished work. Decoration: say "done" in text too. */
export function Postmark(props: PostmarkProps) {
  const arcId = useId()
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" {...props}>
      <circle cx="50" cy="50" r="47" fill="#fbfdf8" fillOpacity="0.92" />
      <g fill="none" stroke="#14281f" strokeWidth="3">
        <circle cx="50" cy="50" r="46" />
        <circle cx="50" cy="50" r="28" strokeWidth="1.5" />
        <path d="M32 44q9-7 18 0t18 0M32 52q9-7 18 0t18 0M32 60q9-7 18 0t18 0" />
      </g>
      <path
        id={arcId}
        d="M13 50a37 37 0 1 1 74 0a37 37 0 1 1-74 0"
        fill="none"
      />
      <text fill="#14281f" fontSize="11" fontWeight="700" letterSpacing="1">
        <textPath href={`#${arcId}`} textLength="220">
          COMPLETED · COMPLETED ·
        </textPath>
      </text>
    </svg>
  )
}
