import * as d3 from 'd3'

import { Plot } from './plot'

import { cn, type WithBasicProps } from '@/lib/utils'

type LossChartProps = WithBasicProps<{
  /** Loss after each step, oldest first. */
  values: number[]
  /** Title shown above the chart. Default "Loss". */
  label?: string
  /** Fix the x axis length (e.g. the max number of steps). Default: `values.length`. */
  maxSteps?: number
  /** Fix the y axis. Default: 0 to the largest value. */
  yDomain?: [number, number]
  format?: (value: number) => string
  color?: string
}>

/** Small live line chart of loss against step, with the latest value in mono digits. */
export function LossChart({
  values,
  label = 'Loss',
  maxSteps,
  yDomain,
  format = (value) => value.toFixed(3),
  color = 'var(--viz-error)',
  className,
  style,
}: LossChartProps) {
  const last = values.length > 0 ? values[values.length - 1] : undefined
  const steps = Math.max(maxSteps ?? values.length - 1, 1)
  const finite = values.filter(Number.isFinite)
  const top = yDomain ?? [0, Math.max(d3.max(finite) ?? 1, 1e-6) * 1.05]

  return (
    <div className={cn('flex flex-col gap-1', className)} style={style}>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="font-medium">{label}</span>
        <span className="tabular text-muted-foreground">
          {last === undefined
            ? '—'
            : Number.isFinite(last)
              ? format(last)
              : 'too big'}
        </span>
      </div>
      <Plot
        label={`${label} over ${values.length} steps`}
        xDomain={[0, steps]}
        yDomain={top as [number, number]}
        aspectRatio={3}
        minHeight={110}
        maxHeight={160}
        xTicks={4}
        yTicks={3}
        margin={{ top: 8, right: 8, bottom: 22, left: 40 }}
      >
        {({ x, y, clipPath }) => {
          const path =
            d3
              .line<number>()
              .defined(Number.isFinite)
              .x((_, index) => x(index))
              .y((value) => y(Math.min(value, top[1])))(values) ?? ''
          const lastIndex = values.length - 1
          return (
            <g aria-hidden="true">
              <path
                d={path}
                fill="none"
                stroke={color}
                strokeWidth={2}
                strokeLinejoin="round"
                clipPath={clipPath}
              />
              {last !== undefined && Number.isFinite(last) ? (
                <circle
                  cx={x(lastIndex)}
                  cy={y(Math.min(last, top[1]))}
                  r={4}
                  fill={color}
                  stroke="var(--background)"
                  strokeWidth={1.5}
                />
              ) : null}
            </g>
          )
        }}
      </Plot>
    </div>
  )
}
