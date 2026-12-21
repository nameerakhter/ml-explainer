import * as d3 from 'd3'
import { useId, useState } from 'react'

import { Axes } from '../../-start-here-kit/axes'
import { VIZ } from '../../-start-here-kit/colors'
import { Legend } from '../../-start-here-kit/legend'
import { ParamSlider } from '../../-start-here-kit/param-slider'
import { Num, Readout } from '../../-start-here-kit/readout'
import { TryThis } from '../../-start-here-kit/try-this'
import { useChartWidth } from '../../-start-here-kit/use-chart-width'

import { LOSS_BY_W } from './loss-curve'

import { InteractivePanel } from '@/components/ml-explainer'

const HEIGHT = 280
const MARGIN = { top: 28, right: 16, bottom: 48, left: 52 }
const W0 = 2
const STEPS = [4, 3, 2, 1, 0.5, 0.2, 0.1, 0.05, 0.02, 0.01]

export default function ZoomExplorer() {
  const [ref, width] = useChartWidth()
  const [stepIndex, setStepIndex] = useState(1)
  const clipId = useId()
  const h = STEPS[stepIndex]

  // Zoom the view around the point so small steps stay visible.
  const halfWidth = Math.max(h * 1.6, 0.25)
  const domain: [number, number] = [W0 - halfWidth * 0.6, W0 + halfWidth * 1.4]
  const xs = d3.range(domain[0], domain[1], (domain[1] - domain[0]) / 200)
  const values = xs.map(LOSS_BY_W.f)
  const x = d3.scaleLinear().domain(domain).range([MARGIN.left, width - MARGIN.right])
  const y = d3
    .scaleLinear()
    .domain(d3.extent(values) as [number, number])
    .nice()
    .range([HEIGHT - MARGIN.bottom, MARGIN.top])

  const l0 = LOSS_BY_W.f(W0)
  const l1 = LOSS_BY_W.f(W0 + h)
  const rise = l1 - l0
  const ratio = rise / h
  const exact = LOSS_BY_W.df(W0)
  const gap = Math.abs(ratio - exact)
  const path =
    d3
      .line<number>()
      .x((_, i) => x(xs[i]))
      .y((v) => y(v))(values) ?? ''

  return (
    <InteractivePanel
      title="Zoom in on the slope"
      description="Rise over run between two points on the curve, as the run gets smaller and smaller."
    >
      <div className="space-y-5">
        <Legend
          items={[
            { label: 'Loss curve', color: VIZ.error, shape: 'line' },
            { label: 'Rise ÷ run between two points', color: VIZ.data, shape: 'dashed' },
            { label: 'Exact slope at w = 2 (tangent)', color: VIZ.gradient, shape: 'line' },
          ]}
        />
        <div ref={ref}>
          <svg
            width={width}
            height={HEIGHT}
            role="img"
            aria-label={`Over a run of ${h}, rise over run is ${ratio.toFixed(1)}. The exact slope is ${exact.toFixed(1)}.`}
            className="block max-w-full"
          >
            <defs>
              <clipPath id={clipId}>
                <rect x={MARGIN.left} y={MARGIN.top} width={width - MARGIN.left - MARGIN.right} height={HEIGHT - MARGIN.top - MARGIN.bottom} />
              </clipPath>
            </defs>
            <Axes x={x} y={y} xLabel="knob w" yLabel="Loss (MSE)" xTicks={4} formatX={d3.format('~r')} formatY={d3.format('~s')} />
            <g clipPath={`url(#${clipId})`}>
              <path d={path} fill="none" stroke={VIZ.error} strokeWidth={3} />
              <line
                x1={x(domain[0])}
                y1={y(l0 + exact * (domain[0] - W0))}
                x2={x(domain[1])}
                y2={y(l0 + exact * (domain[1] - W0))}
                stroke={VIZ.gradient}
                strokeWidth={2}
              />
              <line
                x1={x(domain[0])}
                y1={y(l0 + ratio * (domain[0] - W0))}
                x2={x(domain[1])}
                y2={y(l0 + ratio * (domain[1] - W0))}
                stroke={VIZ.data}
                strokeWidth={2}
                strokeDasharray="6 4"
              />
              {/* run and rise */}
              <line x1={x(W0)} x2={x(W0 + h)} y1={y(l0)} y2={y(l0)} stroke={VIZ.axis} strokeWidth={1.5} />
              <line x1={x(W0 + h)} x2={x(W0 + h)} y1={y(l0)} y2={y(l1)} stroke={VIZ.axis} strokeWidth={1.5} />
            </g>
            <text x={(x(W0) + x(W0 + h)) / 2} y={y(l0) - 6} textAnchor="middle" className="fill-muted-foreground text-[11px]">
              run {h}
            </text>
            <text x={x(W0 + h) + 6} y={(y(l0) + y(l1)) / 2} className="fill-muted-foreground text-[11px]">
              rise {rise.toFixed(1)}
            </text>
            <circle cx={x(W0)} cy={y(l0)} r={6} fill={VIZ.ball} />
            <circle cx={x(W0 + h)} cy={y(l1)} r={5} fill={VIZ.data} />
          </svg>
        </div>

        <ParamSlider
          label="Run (how far apart the two points are)"
          value={stepIndex}
          min={0}
          max={STEPS.length - 1}
          step={1}
          format={(i) => String(STEPS[i])}
          valueText={(i) => `run ${STEPS[i]}`}
          onChange={setStepIndex}
          hint="Slide right to shrink the run. The chart zooms in with it."
        />

        <Readout>
          <p>
            From <span className="font-mono">w = 2</span> to <span className="font-mono">w = {+(W0 + h).toFixed(2)}</span>{' '}
            the loss changes by <Num>{rise.toFixed(2)}</Num>. Rise ÷ run = {rise.toFixed(2)} ÷ {h} ={' '}
            <Num>{ratio.toFixed(1)}</Num>. The exact slope at <span className="font-mono">w = 2</span> is{' '}
            <Num>{exact.toFixed(1)}</Num>
            {gap < 1 ? ' — they agree. Zoomed in far enough, the curve looks like a straight line.' : `, still ${gap.toFixed(1)} away.`}
          </p>
        </Readout>

        <TryThis
          goals={[
            { id: 'close', label: 'Shrink the run until rise ÷ run is within 1 of the exact slope.', done: gap < 1 },
          ]}
        />
      </div>
    </InteractivePanel>
  )
}
