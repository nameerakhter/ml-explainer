import { cn, type WithBasicProps } from '@/lib/utils'

export type LegendItem = {
  label: string
  color: string
  shape: 'dot' | 'line' | 'dashed' | 'square' | 'ring'
}

type LegendProps = WithBasicProps<{ items: LegendItem[] }>

function Swatch({ color, shape }: Pick<LegendItem, 'color' | 'shape'>) {
  return (
    <svg width={22} height={12} aria-hidden className="shrink-0">
      {shape === 'dot' ? <circle cx={11} cy={6} r={5} fill={color} /> : null}
      {shape === 'ring' ? (
        <circle cx={11} cy={6} r={4.5} fill="none" stroke={color} strokeWidth={2} />
      ) : null}
      {shape === 'square' ? (
        <rect x={5} y={0.5} width={11} height={11} fill={color} fillOpacity={0.3} stroke={color} />
      ) : null}
      {shape === 'line' ? (
        <line x1={1} x2={21} y1={6} y2={6} stroke={color} strokeWidth={3} strokeLinecap="round" />
      ) : null}
      {shape === 'dashed' ? (
        <line x1={1} x2={21} y1={6} y2={6} stroke={color} strokeWidth={2.5} strokeDasharray="4 3" />
      ) : null}
    </svg>
  )
}

/** "What you are looking at" — placed before the visual. */
export function Legend({ items, className, style }: LegendProps) {
  return (
    <ul
      aria-label="Legend"
      className={cn('text-muted-foreground flex flex-wrap gap-x-4 gap-y-1.5 text-xs md:text-sm', className)}
      style={style}
    >
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-1.5">
          <Swatch color={item.color} shape={item.shape} />
          <span>{item.label}</span>
        </li>
      ))}
    </ul>
  )
}
