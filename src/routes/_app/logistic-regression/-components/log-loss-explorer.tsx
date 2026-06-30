import * as d3 from 'd3'

import { InteractivePanel } from '@/components/ml-explainer'
import { logLoss } from '@/lib/ml/math'

const WIDTH = 560
const HEIGHT = 260
const MARGIN = { top: 20, right: 24, bottom: 40, left: 48 }

const xScale = d3
  .scaleLinear()
  .domain([0, 1])
  .range([MARGIN.left, WIDTH - MARGIN.right])

const yScale = d3
  .scaleLinear()
  .domain([0, 5])
  .range([HEIGHT - MARGIN.bottom, MARGIN.top])

export default function LogLossExplorer() {
  const class0Points = d3.range(0.001, 0.999, 0.01).map((p) => ({
    p,
    loss: logLoss(0, p),
  }))
  const class0Path =
    d3
      .line<{ p: number; loss: number }>()
      .x((d) => xScale(d.p))
      .y((d) => yScale(Math.min(d.loss, 5)))
      .curve(d3.curveMonotoneX)(class0Points) ?? ''

  const class1Points = d3.range(0.001, 0.999, 0.01).map((p) => ({
    p,
    loss: logLoss(1, p),
  }))
  const class1Path =
    d3
      .line<{ p: number; loss: number }>()
      .x((d) => xScale(d.p))
      .y((d) => yScale(Math.min(d.loss, 5)))
      .curve(d3.curveMonotoneX)(class1Points) ?? ''

  return (
    <InteractivePanel
      title="Why overconfidence hurts"
      description="Blue curve: true label is not spam. Red curve: true label is spam. Watch loss explode near wrong extremes."
    >
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="h-auto w-full"
        role="img"
        aria-label="Log loss curves for class 0 and class 1"
      >
        <path
          d={class0Path}
          fill="none"
          stroke="var(--ml-class-0)"
          strokeWidth={2.5}
        />
        <path
          d={class1Path}
          fill="none"
          stroke="var(--ml-class-1)"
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
          Predicted probability P(y=1)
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
          x={xScale(0.15)}
          y={yScale(1.2)}
          className="fill-ml-class-0 text-[11px] font-medium"
        >
          y = 0
        </text>
        <text
          x={xScale(0.82)}
          y={yScale(1.2)}
          className="fill-ml-class-1 text-[11px] font-medium"
        >
          y = 1
        </text>
      </svg>
    </InteractivePanel>
  )
}
