import * as d3 from 'd3'

import { InteractivePanel } from '@/components/ml-explainer'
import { hingeLoss } from '@/lib/ml/math'

const WIDTH = 560
const HEIGHT = 260
const MARGIN = { top: 20, right: 24, bottom: 40, left: 48 }

const xScale = d3
  .scaleLinear()
  .domain([-2, 2])
  .range([MARGIN.left, WIDTH - MARGIN.right])

const yScale = d3
  .scaleLinear()
  .domain([0, 3])
  .range([HEIGHT - MARGIN.bottom, MARGIN.top])

export default function HingeLossExplorer() {
  const hingePoints = d3.range(-2, 2.01, 0.02).map((margin) => ({
    margin,
    loss: hingeLoss(margin),
  }))
  const hingePath =
    d3
      .line<{ margin: number; loss: number }>()
      .x((d) => xScale(d.margin))
      .y((d) => yScale(d.loss))
      .curve(d3.curveMonotoneX)(hingePoints) ?? ''

  return (
    <InteractivePanel
      title="The hinge loss shape"
      description="Flat at zero inside the safe zone (margin ≥ 1), then ramps up for mistakes"
    >
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="h-auto w-full"
        role="img"
        aria-label="Hinge loss function"
      >
        <line
          x1={xScale(0)}
          x2={xScale(0)}
          y1={MARGIN.top}
          y2={HEIGHT - MARGIN.bottom}
          stroke="var(--ml-grid)"
          strokeDasharray="4 4"
        />
        <line
          x1={xScale(1)}
          x2={xScale(1)}
          y1={MARGIN.top}
          y2={HEIGHT - MARGIN.bottom}
          stroke="var(--ml-margin)"
          strokeDasharray="6 4"
        />
        <path
          d={hingePath}
          fill="none"
          stroke="var(--ml-loss)"
          strokeWidth={2.5}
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
          Margin = y · (wᵀx + b)
        </text>
        <text
          x={14}
          y={(HEIGHT - MARGIN.top - MARGIN.bottom) / 2 + MARGIN.top}
          textAnchor="middle"
          transform={`rotate(-90, 14, ${(HEIGHT - MARGIN.top - MARGIN.bottom) / 2 + MARGIN.top})`}
          className="fill-muted-foreground text-[11px]"
        >
          Loss
        </text>
        <text
          x={xScale(1) + 6}
          y={yScale(2.5)}
          className="fill-muted-foreground text-[10px]"
        >
          margin = 1
        </text>
      </svg>
    </InteractivePanel>
  )
}
