import * as d3 from 'd3'

import { InteractivePanel } from '@/components/ml-explainer'
import { squaredError } from '@/lib/ml/math'

const WIDTH = 560
const HEIGHT = 260
const MARGIN = { top: 20, right: 24, bottom: 40, left: 48 }

const xScale = d3
  .scaleLinear()
  .domain([-4, 4])
  .range([MARGIN.left, WIDTH - MARGIN.right])

const yScale = d3
  .scaleLinear()
  .domain([0, 16])
  .range([HEIGHT - MARGIN.bottom, MARGIN.top])

export default function MseLossExplorer() {
  const lossPoints = d3.range(-4, 4.01, 0.05).map((error) => ({
    error,
    loss: squaredError(0, error),
  }))
  const lossPath =
    d3
      .line<{ error: number; loss: number }>()
      .x((d) => xScale(d.error))
      .y((d) => yScale(d.loss))
      .curve(d3.curveMonotoneX)(lossPoints) ?? ''

  return (
    <InteractivePanel
      title="Why squaring matters"
      description="The U-shaped curve: small misses cost little, big misses cost a lot"
    >
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="h-auto w-full"
        role="img"
        aria-label="Mean squared error as a function of prediction error"
      >
        <path
          d={lossPath}
          fill="none"
          stroke="var(--ml-residual)"
          strokeWidth={2.5}
        />
        {[
          { error: -1, label: 'error = −1 → loss = 1' },
          { error: 2, label: 'error = 2 → loss = 4' },
          { error: -3, label: 'error = −3 → loss = 9' },
        ].map((point) => (
          <g key={point.error}>
            <circle
              cx={xScale(point.error)}
              cy={yScale(squaredError(0, point.error))}
              r={5}
              fill="var(--ml-class-0)"
            />
            <text
              x={xScale(point.error)}
              y={yScale(squaredError(0, point.error)) - 10}
              textAnchor="middle"
              className="fill-muted-foreground text-[9px]"
            >
              {point.label}
            </text>
          </g>
        ))}
        <line
          x1={xScale(0)}
          x2={xScale(0)}
          y1={MARGIN.top}
          y2={HEIGHT - MARGIN.bottom}
          stroke="var(--ml-margin)"
          strokeDasharray="4 4"
        />
        <line
          x1={MARGIN.left}
          x2={WIDTH - MARGIN.right}
          y1={HEIGHT - MARGIN.bottom}
          y2={HEIGHT - MARGIN.bottom}
          stroke="var(--ml-axis)"
        />
        <line
          x1={MARGIN.left}
          x2={MARGIN.left}
          y1={MARGIN.top}
          y2={HEIGHT - MARGIN.bottom}
          stroke="var(--ml-axis)"
        />
        <text
          x={(WIDTH - MARGIN.left - MARGIN.right) / 2 + MARGIN.left}
          y={HEIGHT - 8}
          textAnchor="middle"
          className="fill-muted-foreground text-[11px]"
        >
          Prediction error (ŷ − y)
        </text>
        <text
          x={14}
          y={(HEIGHT - MARGIN.top - MARGIN.bottom) / 2 + MARGIN.top}
          textAnchor="middle"
          transform={`rotate(-90, 14, ${(HEIGHT - MARGIN.top - MARGIN.bottom) / 2 + MARGIN.top})`}
          className="fill-muted-foreground text-[11px]"
        >
          Squared error
        </text>
      </svg>
    </InteractivePanel>
  )
}
