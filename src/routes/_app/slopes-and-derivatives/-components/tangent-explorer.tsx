import * as d3 from 'd3'
import { useId, useState } from 'react'

import { Axes } from '../../-start-here-kit/axes'
import { VIZ } from '../../-start-here-kit/colors'
import { Legend } from '../../-start-here-kit/legend'
import { ParamSlider } from '../../-start-here-kit/param-slider'
import { Num, Readout } from '../../-start-here-kit/readout'
import { TryThis } from '../../-start-here-kit/try-this'
import { useChartWidth } from '../../-start-here-kit/use-chart-width'

import { LOSS_BY_W, W_DOMAIN } from './loss-curve'

import { InteractivePanel } from '@/components/ml-explainer'

const HEIGHT = 300
const MARGIN = { top: 28, right: 16, bottom: 48, left: 52 }
const Y_MAX = 2800
const CURVE = d3.range(W_DOMAIN[0], W_DOMAIN[1] + 0.001, 0.05).map((w) => ({ w, loss: LOSS_BY_W.f(w) }))

function describeSlope(slope: number) {
  const size = Math.abs(slope)
  if (size < 5) return { sign: 'zero', words: 'The ground is flat here. You are at the bottom of the valley.' }
  const steep = size > 300 ? 'very steep' : size > 100 ? 'steep' : 'gentle'
  if (slope < 0) {
    return {
      sign: 'negative',
      words: `The slope is negative: the loss goes down as w grows. Downhill is to the right, so turn w up. The ground is ${steep} here.`,
    }
  }
  return {
    sign: 'positive',
    words: `The slope is positive: the loss goes up as w grows. Downhill is to the left, so turn w down. The ground is ${steep} here.`,
  }
}

export default function TangentExplorer() {
  const [ref, width] = useChartWidth()
  const [w, setW] = useState(1)
  const [dragging, setDragging] = useState(false)
  const clipId = useId()

  const x = d3.scaleLinear().domain(W_DOMAIN).range([MARGIN.left, width - MARGIN.right])
  const y = d3.scaleLinear().domain([0, Y_MAX]).range([HEIGHT - MARGIN.bottom, MARGIN.top])
  const loss = LOSS_BY_W.f(w)
  const slope = LOSS_BY_W.df(w)
  const description = describeSlope(slope)
  const curvePath =
    d3
      .line<{ w: number; loss: number }>()
      .x((d) => x(d.w))
      .y((d) => y(d.loss))(CURVE) ?? ''
  const reach = 2.2
  const tangent = { x1: w - reach, y1: loss - slope * reach, x2: w + reach, y2: loss + slope * reach }
  const arrowDirection = Math.abs(slope) < 5 ? 0 : slope < 0 ? 1 : -1
  const arrowY = HEIGHT - MARGIN.bottom - 12

  const setFromPointer = (event: React.PointerEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    const value = x.invert(event.clientX - box.left)
    setW(Math.round(Math.max(W_DOMAIN[0], Math.min(W_DOMAIN[1], value)) * 10) / 10)
  }

  return (
    <InteractivePanel
      title="Feel the slope"
      description="The curve is the loss for every value of w. Drag along it, or use the slider."
    >
      <div className="space-y-5">
        <Legend
          items={[
            { label: 'Loss for each w', color: VIZ.error, shape: 'line' },
            { label: 'Your model', color: VIZ.ball, shape: 'dot' },
            { label: 'Tangent line (the slope here)', color: VIZ.gradient, shape: 'line' },
            { label: 'Which way is downhill', color: VIZ.model, shape: 'line' },
          ]}
        />
        <div ref={ref}>
          <svg
            width={width}
            height={HEIGHT}
            role="img"
            aria-label={`Loss curve. At w = ${w.toFixed(1)} the loss is ${loss.toFixed(0)} and the slope is ${slope.toFixed(0)}.`}
            className="block max-w-full cursor-ew-resize touch-pan-y select-none"
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId)
              setDragging(true)
              setFromPointer(event)
            }}
            onPointerMove={(event) => {
              if (dragging) setFromPointer(event)
            }}
            onPointerUp={() => setDragging(false)}
          >
            <defs>
              <clipPath id={clipId}>
                <rect x={MARGIN.left} y={MARGIN.top} width={width - MARGIN.left - MARGIN.right} height={HEIGHT - MARGIN.top - MARGIN.bottom} />
              </clipPath>
              <marker id={`${clipId}-arrow`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M0,0 L10,5 L0,10 z" fill={VIZ.model} />
              </marker>
            </defs>
            <Axes x={x} y={y} xLabel="knob w (cones per degree)" yLabel="Loss (MSE)" formatY={d3.format('~s')} />
            <g clipPath={`url(#${clipId})`}>
              <path d={curvePath} fill="none" stroke={VIZ.error} strokeWidth={3} />
              <line
                x1={x(tangent.x1)}
                y1={y(tangent.y1)}
                x2={x(tangent.x2)}
                y2={y(tangent.y2)}
                stroke={VIZ.gradient}
                strokeWidth={2.5}
              />
            </g>
            <line x1={x(w)} x2={x(w)} y1={y(loss)} y2={HEIGHT - MARGIN.bottom} stroke={VIZ.axis} strokeDasharray="3 3" />
            {arrowDirection !== 0 ? (
              <line
                x1={x(w)}
                x2={x(w) + arrowDirection * 48}
                y1={arrowY}
                y2={arrowY}
                stroke={VIZ.model}
                strokeWidth={3}
                markerEnd={`url(#${clipId}-arrow)`}
              />
            ) : null}
            <circle cx={x(w)} cy={y(loss)} r={8} fill={VIZ.ball} stroke="var(--background)" strokeWidth={2} />
          </svg>
        </div>

        <ParamSlider
          label={
            <>
              Knob <span className="font-mono">w</span>
            </>
          }
          value={w}
          min={W_DOMAIN[0]}
          max={W_DOMAIN[1]}
          step={0.1}
          valueText={(v) => `w ${v.toFixed(1)}, slope ${LOSS_BY_W.df(v).toFixed(0)}`}
          onChange={setW}
        />

        <div className="grid grid-cols-3 gap-3">
          <div className="border-border rounded-lg border px-3 py-2">
            <p className="text-muted-foreground text-xs">w</p>
            <p className="font-mono text-lg tabular-nums">{w.toFixed(1)}</p>
          </div>
          <div className="border-border rounded-lg border px-3 py-2">
            <p className="text-muted-foreground text-xs">loss</p>
            <p className="font-mono text-lg tabular-nums">{loss.toFixed(0)}</p>
          </div>
          <div className="border-primary rounded-lg border px-3 py-2">
            <p className="text-muted-foreground text-xs">slope</p>
            <p className="font-mono text-lg tabular-nums">{slope.toFixed(0)}</p>
          </div>
        </div>

        <Readout>
          <p>
            At <span className="font-mono">w = {w.toFixed(1)}</span> the slope is <Num>{slope.toFixed(0)}</Num>.{' '}
            {description.words}
          </p>
          {Math.abs(slope) >= 5 ? (
            <p className="mt-2">
              In numbers: nudge <span className="font-mono">w</span> up by 0.01 and the loss changes by about{' '}
              <Num>{(slope * 0.01).toFixed(2)}</Num>.
            </p>
          ) : null}
        </Readout>

        <TryThis
          goals={[
            { id: 'flat', label: 'Find the spot where the slope is (almost) zero.', done: Math.abs(slope) < 5 },
            { id: 'steep', label: 'Find a spot where the slope is steeper than 300 (plus or minus).', done: Math.abs(slope) > 300 },
            { id: 'positive', label: 'Find a spot where turning w down would lower the loss.', done: slope > 20 },
          ]}
        />
      </div>
    </InteractivePanel>
  )
}
