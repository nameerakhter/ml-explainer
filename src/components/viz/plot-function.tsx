import * as d3 from 'd3'

import { usePlot } from './plot'

type PlotFunctionProps = {
  /** y = fn(x), in data units. */
  fn: (x: number) => number
  /** CSS color. Use a viz token, e.g. `var(--viz-model)`. */
  color?: string
  strokeWidth?: number
  dashed?: boolean
  /** Number of samples across the x domain. Default 120. */
  samples?: number
  /** Limit drawing to part of the x domain. */
  domain?: [number, number]
}

/** Draws a function as a smooth line inside a `Plot`, clipped to the plot area. */
export function PlotFunction({
  fn,
  color = 'var(--viz-model)',
  strokeWidth = 2.5,
  dashed = false,
  samples = 120,
  domain,
}: PlotFunctionProps) {
  const { x, y, clipPath } = usePlot()
  const [start, end] = domain ?? (x.domain() as [number, number])
  const points = d3.range(samples + 1).map((index) => {
    const value = start + ((end - start) * index) / samples
    return [value, fn(value)] as const
  })
  const path =
    d3
      .line<readonly [number, number]>()
      .defined(([, value]) => Number.isFinite(value))
      .x(([value]) => x(value))
      .y(([, value]) => y(value))(points) ?? ''

  return (
    <path
      d={path}
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeDasharray={dashed ? '6 5' : undefined}
      strokeLinecap="round"
      clipPath={clipPath}
      aria-hidden="true"
    />
  )
}
