type ClassMarkerProps = {
  cx: number
  cy: number
  /** 0 = first class (circle), 1 = second class (triangle). Shape is never only color. */
  label: 0 | 1
  r?: number
  /** Dim the marker, for example for points not in a bootstrap sample. */
  faded?: boolean
  /** Thick outline, for example for the k nearest neighbors. */
  highlighted?: boolean
}

export const CLASS_COLORS = ['var(--ml-class-0)', 'var(--ml-class-1)'] as const

/** SVG marker for a labeled point: circle for class 0, triangle for class 1. */
export function ClassMarker({ cx, cy, label, r = 6, faded = false, highlighted = false }: ClassMarkerProps) {
  const common = {
    fill: CLASS_COLORS[label],
    fillOpacity: faded ? 0.25 : 0.9,
    stroke: highlighted ? 'var(--foreground)' : 'var(--background)',
    strokeWidth: highlighted ? 2.5 : 1.25,
    strokeOpacity: faded ? 0.4 : 1,
  }
  if (label === 0) return <circle cx={cx} cy={cy} r={r} {...common} />
  const s = r * 1.25
  const points = `${cx},${cy - s} ${cx + s * 0.95},${cy + s * 0.7} ${cx - s * 0.95},${cy + s * 0.7}`
  return <polygon points={points} {...common} />
}

type LegendItem = { label: string; swatch: React.ReactNode }

type LegendProps = { items: LegendItem[] }

/** Legend placed before the visual. */
export function Legend({ items }: LegendProps) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs" aria-label="Legend">
      {items.map((item) => (
        <li key={item.label} className="text-muted-foreground flex items-center gap-1.5">
          <svg width={16} height={16} viewBox="0 0 16 16" aria-hidden>
            {item.swatch}
          </svg>
          {item.label}
        </li>
      ))}
    </ul>
  )
}

/** Ready-made swatches for `Legend`. */
export const SWATCH = {
  class0: <ClassMarker cx={8} cy={8} r={5} label={0} />,
  class1: <ClassMarker cx={8} cy={9} r={5} label={1} />,
  line: (color: string, dashed = false) => (
    <line x1={1} x2={15} y1={8} y2={8} stroke={color} strokeWidth={2.5} strokeDasharray={dashed ? '3 2' : undefined} />
  ),
  dot: (color: string) => <circle cx={8} cy={8} r={4.5} fill={color} />,
  ring: (color: string) => <circle cx={8} cy={8} r={5} fill="none" stroke={color} strokeWidth={2} />,
  area: (color: string) => <rect x={2} y={2} width={12} height={12} rx={2} fill={color} fillOpacity={0.3} />,
}
