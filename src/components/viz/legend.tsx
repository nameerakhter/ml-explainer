import { markerPath, type MarkerShape } from './data-point'

import { cn, type WithBasicProps } from '@/lib/utils'

export type LegendItem = {
  label: React.ReactNode
  /** CSS color, e.g. `var(--viz-model)`. */
  color: string
  /** Marker for points, `line`/`dashed` for lines, `area` for regions. Default `circle`. */
  shape?: MarkerShape | 'line' | 'dashed' | 'area' | 'ring'
}

type LegendProps = WithBasicProps<{
  items: LegendItem[]
}>

/** Key for a chart. Place it before the visual, so readers know what they look at. */
export function Legend({ items, className, style }: LegendProps) {
  return (
    <ul
      aria-label="Legend"
      className={cn(
        'flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-muted-foreground',
        className,
      )}
      style={style}
    >
      {items.map((item, index) => (
        <li key={index} className="flex items-center gap-1.5">
          <Swatch color={item.color} shape={item.shape ?? 'circle'} />
          <span>{item.label}</span>
        </li>
      ))}
    </ul>
  )
}

function Swatch({ color, shape }: Required<Omit<LegendItem, 'label'>>) {
  return (
    <svg
      width={18}
      height={14}
      viewBox="-9 -7 18 14"
      aria-hidden="true"
      className="shrink-0"
    >
      {shape === 'line' || shape === 'dashed' ? (
        <line
          x1={-8}
          x2={8}
          y1={0}
          y2={0}
          stroke={color}
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeDasharray={shape === 'dashed' ? '3 3' : undefined}
        />
      ) : shape === 'area' ? (
        <rect
          x={-8}
          y={-6}
          width={16}
          height={12}
          rx={2}
          fill={color}
          opacity={0.35}
        />
      ) : shape === 'ring' ? (
        <circle r={5} fill="none" stroke={color} strokeWidth={2} />
      ) : (
        <path d={markerPath(shape, 4.5)} fill={color} />
      )}
    </svg>
  )
}
