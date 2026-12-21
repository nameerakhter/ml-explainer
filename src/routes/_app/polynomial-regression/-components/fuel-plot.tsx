import * as d3 from 'd3'

import { PlotAxes } from '../../-track-supervised'

import { FUEL_SPEED_RANGE, FUEL_USE_RANGE } from '@/lib/ml/datasets/fuel'
import type { XYPoint } from '@/lib/ml/polynomial'

export const PLOT = { width: 480, height: 300, margin: { top: 16, right: 16, bottom: 46, left: 50 } }

export const xScale = d3
  .scaleLinear()
  .domain([FUEL_SPEED_RANGE.min, FUEL_SPEED_RANGE.max])
  .range([PLOT.margin.left, PLOT.width - PLOT.margin.right])

export const yScale = d3
  .scaleLinear()
  .domain([FUEL_USE_RANGE.min, FUEL_USE_RANGE.max])
  .range([PLOT.height - PLOT.margin.bottom, PLOT.margin.top])

const SAMPLE_XS = d3.range(FUEL_SPEED_RANGE.min, FUEL_SPEED_RANGE.max + 0.01, 0.5)

/** SVG path for a curve y = predict(x), clipped to the plot area by the caller. */
export function curvePath(predict: (x: number) => number) {
  const [yMin, yMax] = yScale.domain()
  const pad = (yMax - yMin) * 2
  return (
    d3
      .line<number>()
      .x((x) => xScale(x))
      // Clamp far-off values so the path stays drawable; the clip path hides the overflow.
      .y((x) => yScale(Math.min(yMax + pad, Math.max(yMin - pad, predict(x)))))(SAMPLE_XS) ?? ''
  )
}

type FuelPlotProps = React.PropsWithChildren<{
  label: string
  points: XYPoint[]
  /** Hollow points, for example new trips the model never saw. */
  hollowPoints?: XYPoint[]
  predict?: (x: number) => number
  /** Draw dashed lines from each point to the curve. */
  showMisses?: boolean
  clipId: string
}>

/** Fuel use vs speed scatter with an optional model curve. */
export function FuelPlot({ label, points, hollowPoints = [], predict, showMisses = false, clipId, children }: FuelPlotProps) {
  return (
    <svg viewBox={`0 0 ${PLOT.width} ${PLOT.height}`} className="h-auto w-full touch-pan-y" role="img" aria-label={label}>
      <defs>
        <clipPath id={clipId}>
          <rect
            x={PLOT.margin.left}
            y={PLOT.margin.top}
            width={PLOT.width - PLOT.margin.left - PLOT.margin.right}
            height={PLOT.height - PLOT.margin.top - PLOT.margin.bottom}
          />
        </clipPath>
      </defs>
      <PlotAxes x={xScale} y={yScale} xLabel="Speed (km/h)" yLabel="Fuel (L per 100 km)" />
      <g clipPath={`url(#${clipId})`}>
        {predict && showMisses
          ? points.map((p) => (
            <line
              key={`miss-${p.x}`}
              x1={xScale(p.x)}
              x2={xScale(p.x)}
              y1={yScale(p.y)}
              y2={yScale(predict(p.x))}
              stroke="var(--ml-residual)"
              strokeWidth={1.5}
              strokeDasharray="4 3"
            />
          ))
          : null}
        {predict ? (
          <path d={curvePath(predict)} fill="none" stroke="var(--ml-regression-line)" strokeWidth={3} />
        ) : null}
        {children}
      </g>
      {points.map((p) => (
        <circle
          key={`p-${p.x}`}
          cx={xScale(p.x)}
          cy={yScale(p.y)}
          r={5.5}
          fill="var(--ml-class-0)"
          stroke="var(--background)"
          strokeWidth={1.25}
        />
      ))}
      {hollowPoints.map((p) => (
        <circle
          key={`h-${p.x}`}
          cx={xScale(p.x)}
          cy={yScale(p.y)}
          r={5}
          fill="var(--background)"
          stroke="var(--ml-support-vector)"
          strokeWidth={2.5}
        />
      ))}
    </svg>
  )
}
