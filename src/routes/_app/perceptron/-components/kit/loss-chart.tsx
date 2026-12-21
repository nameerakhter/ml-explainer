import * as d3 from 'd3'

import { cn, type WithBasicProps } from '@/lib/utils'

export type LossSeries = {
  id: string
  label: string
  color: string
  values: number[]
  dashed?: boolean
  /** Draw thin and pale (an earlier run kept for comparison). */
  faded?: boolean
}

type LossChartProps = WithBasicProps<{
  series: LossSeries[]
  /** Fix the x-axis length; defaults to the longest series. */
  maxSteps?: number
  /** Fix the top of the y-axis; defaults to the largest value. */
  yMax?: number
  xLabel?: string
  yLabel?: string
  height?: number
  ariaLabel: string
}>

const WIDTH = 420
const MARGIN = { top: 10, right: 10, bottom: 30, left: 40 }

/** Small live line chart of loss vs step. */
export default function LossChart({
  series,
  maxSteps,
  yMax,
  xLabel = 'training step',
  yLabel = 'loss',
  height = 160,
  ariaLabel,
  className,
  style,
}: LossChartProps) {
  const longest = Math.max(2, ...series.map((s) => s.values.length))
  const steps = Math.max(maxSteps ?? 0, longest)
  const top = yMax ?? Math.max(0.1, ...series.flatMap((s) => s.values.filter(Number.isFinite)))
  const x = d3.scaleLinear().domain([0, steps - 1]).range([MARGIN.left, WIDTH - MARGIN.right])
  const y = d3.scaleLinear().domain([0, top]).range([height - MARGIN.bottom, MARGIN.top]).nice()
  const line = d3
    .line<number>()
    .defined((v) => Number.isFinite(v))
    .x((_, i) => x(i))
    .y((v) => y(Math.min(v, top * 1.05)))

  return (
    <svg viewBox={`0 0 ${WIDTH} ${height}`} role="img" aria-label={ariaLabel} className={cn('h-auto w-full', className)} style={style}>
      {y.ticks(3).map((t) => (
        <g key={t}>
          <line x1={MARGIN.left} x2={WIDTH - MARGIN.right} y1={y(t)} y2={y(t)} stroke="var(--viz-grid)" strokeOpacity={0.6} />
          <text x={MARGIN.left - 5} y={y(t) + 3} textAnchor="end" className="fill-muted-foreground text-[10px]">
            {t}
          </text>
        </g>
      ))}
      <line x1={MARGIN.left} x2={WIDTH - MARGIN.right} y1={height - MARGIN.bottom} y2={height - MARGIN.bottom} stroke="var(--viz-axis)" />
      {series.map((s) => (
        <path
          key={s.id}
          d={line(s.values) ?? ''}
          fill="none"
          stroke={s.color}
          strokeWidth={s.faded ? 1.25 : 2.25}
          strokeOpacity={s.faded ? 0.35 : 1}
          strokeDasharray={s.dashed ? '5 4' : undefined}
        />
      ))}
      <text x={(MARGIN.left + WIDTH - MARGIN.right) / 2} y={height - 6} textAnchor="middle" className="fill-muted-foreground text-[10px]">
        {xLabel}
      </text>
      <text x={MARGIN.left} y={MARGIN.top - 1} className="fill-muted-foreground text-[10px]">
        {yLabel}
      </text>
    </svg>
  )
}
