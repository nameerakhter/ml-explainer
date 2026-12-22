import { cn, type WithBasicProps } from '@/lib/utils'

const RINGS = [1, 2, 3, 4, 5, 6, 7]

/** Faint contour lines, for decoration. The parent sets the size and position. */
export function ContourPattern({ className, style }: WithBasicProps) {
  return (
    <svg
      viewBox="0 0 400 240"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className={cn('pointer-events-none fill-none stroke-border', className)}
      style={style}
    >
      {RINGS.map((ring) => (
        <path
          key={ring}
          d="M-1 0C-1-.55-.45-1 .2-.9S1.1-.45 1 .15.4.95-.2.9-1 .55-1 0Z"
          transform={`translate(${260 - ring * 4} ${120 + ring * 3}) scale(${ring * 30} ${ring * 20})`}
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  )
}
