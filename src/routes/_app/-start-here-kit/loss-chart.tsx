import * as d3 from 'd3'
import { useId } from 'react'

import { Axes } from './axes'
import { VIZ } from './colors'
import { useChartWidth } from './use-chart-width'

import { cn, type WithBasicProps } from '@/lib/utils'

type LossChartProps = WithBasicProps<{
  /** Loss after each step; index 0 is the start. */
  losses: number[]
  /** A faint second series to compare against. */
  compare?: number[]
  /** Loss of the best possible model, drawn as a dashed floor. */
  floor?: number
  height?: number
  /** Fix the x domain, e.g. to the max number of steps. */
  maxSteps?: number
  xLabel?: string
  label: string
}>

const MARGIN = { top: 22, right: 12, bottom: 38, left: 52 }

/** A small live line chart of loss vs step. */
export function LossChart({
  losses,
  compare,
  floor,
  height = 160,
  maxSteps,
  xLabel = 'step',
  label,
  className,
  style,
}: LossChartProps) {
  const [ref, width] = useChartWidth()
  const steps = Math.max(maxSteps ?? 0, losses.length - 1, (compare?.length ?? 1) - 1, 10)
  const all = [...losses, ...(compare ?? [])].filter(Number.isFinite)
  const top = Math.max(d3.quantile(all, 0.98) ?? 1, floor ?? 0, 1) * 1.1
  const x = d3.scaleLinear().domain([0, steps]).range([MARGIN.left, width - MARGIN.right])
  const y = d3
    .scaleLinear()
    .domain([0, top])
    .range([height - MARGIN.bottom, MARGIN.top])
    .nice()
  // Clip the curves to the plot area. Clamping each point would flatten a diverging run into a fake plateau.
  const clipId = useId()
  const line = d3
    .line<number>()
    .x((_, i) => x(i))
    .y((d) => y(d))
  const last = losses[losses.length - 1]

  return (
    <div ref={ref} className={cn('w-full', className)} style={style}>
      <svg width={width} height={height} role="img" aria-label={label} className="block max-w-full">
        <Axes x={x} y={y} xLabel={xLabel} yLabel="loss" xTicks={5} yTicks={3} formatY={d3.format('~s')} />
        <defs>
          <clipPath id={clipId}>
            <rect
              x={MARGIN.left}
              y={MARGIN.top}
              width={Math.max(0, width - MARGIN.left - MARGIN.right)}
              height={height - MARGIN.top - MARGIN.bottom}
            />
          </clipPath>
        </defs>
        {floor !== undefined ? (
          <line
            x1={MARGIN.left}
            x2={width - MARGIN.right}
            y1={y(floor)}
            y2={y(floor)}
            stroke={VIZ.model}
            strokeDasharray="4 4"
          />
        ) : null}
        {compare && compare.length > 1 ? (
          <path d={line(compare) ?? ''} clipPath={`url(#${clipId})`} fill="none" stroke={VIZ.axis} strokeOpacity={0.6} strokeWidth={1.5} />
        ) : null}
        {losses.length > 1 ? (
          <path d={line(losses) ?? ''} clipPath={`url(#${clipId})`} fill="none" stroke={VIZ.error} strokeWidth={2.5} />
        ) : null}
        {Number.isFinite(last) ? (
          <circle cx={x(losses.length - 1)} cy={y(Math.min(last, y.domain()[1]))} r={4} fill={VIZ.error} />
        ) : null}
      </svg>
    </div>
  )
}
