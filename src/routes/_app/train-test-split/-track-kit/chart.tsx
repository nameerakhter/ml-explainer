/** Small chart helpers for the generalization track (temporary until `@/components/viz` lands). */
import { useMeasure } from '@uidotdev/usehooks'
import type * as d3 from 'd3'

import { cn, type WithBasicProps } from '@/lib/utils'

/** Measure the width of a container so charts draw at real pixel size (text stays readable). */
export function useChartWidth(fallback = 560) {
  const [ref, { width }] = useMeasure<HTMLDivElement>()
  return [ref, Math.max(260, Math.round(width ?? fallback))] as const
}

export type Margin = { top: number; right: number; bottom: number; left: number }

type AxesProps = {
  x: d3.ScaleLinear<number, number> | d3.ScaleLogarithmic<number, number>
  y: d3.ScaleLinear<number, number> | d3.ScaleLogarithmic<number, number>
  xLabel?: string
  yLabel?: string
  xTicks?: number[]
  yTicks?: number[]
  xFormat?: (value: number) => string
  yFormat?: (value: number) => string
  grid?: boolean
}

/** Axes, tick labels and light grid lines for a 2D chart. */
export function Axes({
  x,
  y,
  xLabel,
  yLabel,
  xTicks,
  yTicks,
  xFormat = String,
  yFormat = String,
  grid = true,
}: AxesProps) {
  const [x0, x1] = x.range()
  const [y0, y1] = y.range()
  const xs = xTicks ?? x.ticks(5)
  const ys = yTicks ?? y.ticks(5)
  return (
    <g className="text-[11px]">
      {grid
        ? ys.map((tick) => (
          <line key={`gy${tick}`} x1={x0} x2={x1} y1={y(tick)} y2={y(tick)} stroke="var(--ml-grid)" />
        ))
        : null}
      <line x1={x0} x2={x1} y1={y0} y2={y0} stroke="var(--ml-axis)" />
      <line x1={x0} x2={x0} y1={y0} y2={y1} stroke="var(--ml-axis)" />
      {xs.map((tick) => (
        <text key={`x${tick}`} x={x(tick)} y={y0 + 16} textAnchor="middle" className="fill-muted-foreground">
          {xFormat(tick)}
        </text>
      ))}
      {ys.map((tick) => (
        <text key={`y${tick}`} x={x0 - 6} y={y(tick) + 4} textAnchor="end" className="fill-muted-foreground">
          {yFormat(tick)}
        </text>
      ))}
      {xLabel ? (
        <text x={(x0 + x1) / 2} y={y0 + 34} textAnchor="middle" className="fill-muted-foreground">
          {xLabel}
        </text>
      ) : null}
      {yLabel ? (
        <text
          x={x0}
          y={y1 - 10}
          textAnchor="start"
          className="fill-muted-foreground"
        >
          {yLabel}
        </text>
      ) : null}
    </g>
  )
}

export type LegendShape = 'circle' | 'square' | 'line' | 'dashed' | 'diamond' | 'band'

export type LegendItem = { label: string; color: string; shape: LegendShape }

export function LegendSwatch({ color, shape }: Omit<LegendItem, 'label'>) {
  return (
    <svg width={18} height={12} viewBox="0 0 18 12" aria-hidden className="shrink-0">
      {shape === 'circle' ? <circle cx={9} cy={6} r={4.5} fill={color} /> : null}
      {shape === 'square' ? <rect x={4.5} y={1.5} width={9} height={9} fill="none" stroke={color} strokeWidth={2} /> : null}
      {shape === 'diamond' ? <path d="M9 1 L14 6 L9 11 L4 6 Z" fill={color} /> : null}
      {shape === 'line' ? <line x1={1} x2={17} y1={6} y2={6} stroke={color} strokeWidth={3} /> : null}
      {shape === 'dashed' ? <line x1={1} x2={17} y1={6} y2={6} stroke={color} strokeWidth={2} strokeDasharray="4 3" /> : null}
      {shape === 'band' ? <rect x={1} y={2} width={16} height={8} fill={color} opacity={0.3} /> : null}
    </svg>
  )
}

/** Legend shown before a visual, so the reader knows what each mark means. */
export function Legend({ items, className, style }: WithBasicProps<{ items: LegendItem[] }>) {
  return (
    <ul className={cn('text-muted-foreground flex flex-wrap gap-x-4 gap-y-1 text-xs', className)} style={style}>
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-1.5">
          <LegendSwatch color={item.color} shape={item.shape} />
          {item.label}
        </li>
      ))}
    </ul>
  )
}

/** Square marker used for test points (color is never the only signal). */
export function SquareMark({
  cx,
  cy,
  size = 9,
  color,
  filled = false,
  opacity = 1,
}: {
  cx: number
  cy: number
  size?: number
  color: string
  filled?: boolean
  opacity?: number
}) {
  return (
    <rect
      x={cx - size / 2}
      y={cy - size / 2}
      width={size}
      height={size}
      fill={filled ? color : 'var(--card)'}
      stroke={color}
      strokeWidth={2}
      opacity={opacity}
    />
  )
}
