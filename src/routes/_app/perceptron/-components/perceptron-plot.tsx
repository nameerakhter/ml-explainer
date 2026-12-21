import { useId } from 'react'

import { DataPoint, Plot } from '@/components/viz'
import type { LabeledPoint } from '@/lib/ml/datasets/types'
import {
  boundarySegment,
  perceptronOutput,
  positiveRegion,
  type PerceptronParams,
} from '@/lib/ml/perceptron'

const POINT_RADIUS = 7

type PerceptronPlotProps = {
  data: LabeledPoint[]
  params: PerceptronParams
  xDomain: [number, number]
  yDomain: [number, number]
  xLabel: string
  yLabel: string
  label: string
  /** Draw the weight vector as an arrow from the line. */
  showArrow?: boolean
  /** Index of a point to highlight (the one the learning rule just used). */
  highlight?: number | null
}

/** 2D data, the neuron's two regions, its boundary line and (optionally) its weight arrow. */
export default function PerceptronPlot({
  data,
  params,
  xDomain,
  yDomain,
  xLabel,
  yLabel,
  label,
  showArrow = false,
  highlight = null,
}: PerceptronPlotProps) {
  const markerId = `weight-arrow-${useId().replace(/:/g, '')}`
  const region = positiveRegion(params, xDomain, yDomain)
  const segment = boundarySegment(params, xDomain, yDomain)
  const norm = Math.hypot(params.w1, params.w2)

  // Arrow: from the point on the line closest to the middle of the plot, along w.
  const cx = (xDomain[0] + xDomain[1]) / 2
  const cy = (yDomain[0] + yDomain[1]) / 2
  const arrowLength = 0.18 * (xDomain[1] - xDomain[0])
  let arrow: { from: [number, number]; to: [number, number] } | null = null
  if (showArrow && norm > 1e-6 && segment) {
    const distance = (params.w1 * cx + params.w2 * cy + params.b) / norm
    const fx = cx - (distance * params.w1) / norm
    const fy = cy - (distance * params.w2) / norm
    arrow = { from: [fx, fy], to: [fx + (arrowLength * params.w1) / norm, fy + (arrowLength * params.w2) / norm] }
  }

  return (
    <Plot
      xDomain={xDomain}
      yDomain={yDomain}
      xLabel={xLabel}
      yLabel={yLabel}
      label={label}
      aspectRatio={1}
      maxHeight={440}
    >
      {({ x, y, clipPath }) => (
        <>
          <defs>
            <marker id={markerId} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" fill="var(--foreground)" />
            </marker>
          </defs>
          <g clipPath={clipPath}>
            <rect
              x={x(xDomain[0])}
              y={y(yDomain[1])}
              width={x(xDomain[1]) - x(xDomain[0])}
              height={y(yDomain[0]) - y(yDomain[1])}
              fill="var(--viz-class-a)"
              fillOpacity={0.12}
            />
            {region.length > 2 ? (
              <polygon
                points={region.map(([px, py]) => `${x(px)},${y(py)}`).join(' ')}
                fill="var(--viz-class-b)"
                fillOpacity={0.16}
              />
            ) : null}
            {segment ? (
              <line
                x1={x(segment[0][0])}
                y1={y(segment[0][1])}
                x2={x(segment[1][0])}
                y2={y(segment[1][1])}
                stroke="var(--viz-model)"
                strokeWidth={3}
              />
            ) : null}
            {arrow ? (
              <g>
                <line
                  x1={x(arrow.from[0])}
                  y1={y(arrow.from[1])}
                  x2={x(arrow.to[0])}
                  y2={y(arrow.to[1])}
                  stroke="var(--foreground)"
                  strokeWidth={2}
                  markerEnd={`url(#${markerId})`}
                />
                <text
                  x={(x(arrow.from[0]) + x(arrow.to[0])) / 2 - 4}
                  y={(y(arrow.from[1]) + y(arrow.to[1])) / 2 - 8}
                  className="fill-foreground text-[13px] font-semibold italic"
                >
                  w
                </text>
              </g>
            ) : null}
          </g>
          {data.map((point, index) => (
            <g key={index}>
              {perceptronOutput(params, point.x, point.y) !== point.label ? (
                <circle
                  cx={x(point.x)}
                  cy={y(point.y)}
                  r={POINT_RADIUS + 5}
                  fill="none"
                  stroke="var(--foreground)"
                  strokeWidth={1.5}
                  strokeDasharray="2 2"
                />
              ) : null}
              <DataPoint
                x={point.x}
                y={point.y}
                color={point.label === 1 ? 'var(--viz-class-b)' : 'var(--viz-class-a)'}
                shape={point.label === 1 ? 'triangle' : 'circle'}
                radius={POINT_RADIUS}
                ring={highlight === index}
              />
            </g>
          ))}
        </>
      )}
    </Plot>
  )
}
