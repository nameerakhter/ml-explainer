import * as d3 from 'd3'
import { useState } from 'react'

import { LOSS_BY_W } from './loss-curve'

import { Playground, Readout, TryThis, Value } from '@/components/lesson'
import { ParamSlider, Plot } from '@/components/viz'

const W0 = 2
const STEPS = [4, 3, 2, 1, 0.5, 0.2, 0.1, 0.05, 0.02, 0.01]
const START_INDEX = 1
const formatW = d3.format('~r')
const formatLoss = d3.format('~s')

export default function ZoomExplorer() {
  const [stepIndex, setStepIndex] = useState(START_INDEX)
  const h = STEPS[stepIndex]

  // Zoom the view around the point so small steps stay visible.
  const halfWidth = Math.max(h * 1.6, 0.25)
  const domain: [number, number] = [W0 - halfWidth * 0.6, W0 + halfWidth * 1.4]
  const xs = d3.range(domain[0], domain[1], (domain[1] - domain[0]) / 200)
  const values = xs.map(LOSS_BY_W.f)
  const yDomain = d3
    .scaleLinear()
    .domain(d3.extent(values) as [number, number])
    .nice()
    .domain() as [number, number]

  const l0 = LOSS_BY_W.f(W0)
  const l1 = LOSS_BY_W.f(W0 + h)
  const rise = l1 - l0
  const ratio = rise / h
  const exact = LOSS_BY_W.df(W0)
  const gap = Math.abs(ratio - exact)

  return (
    <Playground
      title="Zoom in on the slope"
      description="Rise over run between two points on the curve, as the run gets smaller and smaller."
      onReset={() => setStepIndex(START_INDEX)}
      legend={[
        { label: 'Loss curve', color: 'var(--viz-error)', shape: 'line' },
        { label: 'Rise ÷ run between two points', color: 'var(--viz-data)', shape: 'dashed' },
        { label: 'Exact slope at w = 2 (tangent)', color: 'var(--viz-highlight)', shape: 'line' },
      ]}
      readout={
        <Readout>
          <p>
            From <span className="font-mono">w = 2</span> to <span className="font-mono">w = {+(W0 + h).toFixed(2)}</span>{' '}
            the loss changes by <Value>{rise.toFixed(2)}</Value>. Rise ÷ run = {rise.toFixed(2)} ÷ {h} ={' '}
            <Value>{ratio.toFixed(1)}</Value>. The exact slope at <span className="font-mono">w = 2</span> is{' '}
            <Value>{exact.toFixed(1)}</Value>
            {gap < 1
              ? ' — they agree. Zoomed in far enough, the curve looks like a straight line.'
              : `, still ${gap.toFixed(1)} away.`}
          </p>
        </Readout>
      }
      controls={
        <ParamSlider
          label="Run (how far apart the two points are)"
          value={stepIndex}
          min={0}
          max={STEPS.length - 1}
          step={1}
          format={(i) => String(STEPS[i])}
          valueText={(i) => `run ${STEPS[i]}`}
          onChange={setStepIndex}
          description="Slide right to shrink the run. The chart zooms in with it."
        />
      }
      footer={<TryThis done={gap < 1}>Shrink the run until rise ÷ run is within 1 of the exact slope.</TryThis>}
    >
      <Plot
        label={`Over a run of ${h}, rise over run is ${ratio.toFixed(1)}. The exact slope is ${exact.toFixed(1)}.`}
        xDomain={domain}
        yDomain={yDomain}
        xLabel="knob w"
        yLabel="Loss (MSE)"
        xTicks={6}
        xTickFormat={formatW}
        yTickFormat={formatLoss}
      >
        {({ x, y, clipPath }) => {
          const path =
            d3
              .line<number>()
              .x((_, i) => x(xs[i]))
              .y((v) => y(v))(values) ?? ''
          return (
            <>
              <g clipPath={clipPath}>
                <path d={path} fill="none" stroke="var(--viz-error)" strokeWidth={3} />
                <line
                  x1={x(domain[0])}
                  y1={y(l0 + exact * (domain[0] - W0))}
                  x2={x(domain[1])}
                  y2={y(l0 + exact * (domain[1] - W0))}
                  stroke="var(--viz-highlight)"
                  strokeWidth={2}
                />
                <line
                  x1={x(domain[0])}
                  y1={y(l0 + ratio * (domain[0] - W0))}
                  x2={x(domain[1])}
                  y2={y(l0 + ratio * (domain[1] - W0))}
                  stroke="var(--viz-data)"
                  strokeWidth={2}
                  strokeDasharray="6 4"
                />
                {/* run and rise */}
                <line x1={x(W0)} x2={x(W0 + h)} y1={y(l0)} y2={y(l0)} stroke="var(--viz-axis)" strokeWidth={1.5} />
                <line x1={x(W0 + h)} x2={x(W0 + h)} y1={y(l0)} y2={y(l1)} stroke="var(--viz-axis)" strokeWidth={1.5} />
              </g>
              <text
                x={(x(W0) + x(W0 + h)) / 2}
                y={y(l0) - 6}
                textAnchor="middle"
                className="fill-muted-foreground text-[11px]"
              >
                run {h}
              </text>
              <text x={x(W0 + h) + 6} y={(y(l0) + y(l1)) / 2} className="fill-muted-foreground text-[11px]">
                rise {rise.toFixed(1)}
              </text>
              <circle cx={x(W0)} cy={y(l0)} r={6} fill="var(--primary)" />
              <circle cx={x(W0 + h)} cy={y(l1)} r={5} fill="var(--viz-data)" />
            </>
          )
        }}
      </Plot>
    </Playground>
  )
}
