import * as d3 from 'd3'
import { useId, useState } from 'react'

import { LOSS_BY_W, W_DOMAIN } from './loss-curve'

import { Playground, Readout, Stat, TryThis, Value } from '@/components/lesson'
import { DraggablePoint, ParamSlider, Plot } from '@/components/viz'

const Y_MAX = 2800
const START_W = 1
const CURVE = d3.range(W_DOMAIN[0], W_DOMAIN[1] + 0.001, 0.05).map((w) => ({ w, loss: LOSS_BY_W.f(w) }))
const formatLoss = d3.format('~s')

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

function snapW(value: number) {
  return Math.round(Math.max(W_DOMAIN[0], Math.min(W_DOMAIN[1], value)) * 10) / 10
}

export default function TangentExplorer() {
  const [w, setW] = useState(START_W)
  const markerId = `${useId().replace(/:/g, '')}-arrow`

  const loss = LOSS_BY_W.f(w)
  const slope = LOSS_BY_W.df(w)
  const description = describeSlope(slope)
  const reach = 2.2
  const tangent = { x1: w - reach, y1: loss - slope * reach, x2: w + reach, y2: loss + slope * reach }
  const arrowDirection = Math.abs(slope) < 5 ? 0 : slope < 0 ? 1 : -1

  return (
    <Playground
      title="Feel the slope"
      description="The curve is the loss for every value of w. Drag along it, or use the slider."
      onReset={() => setW(START_W)}
      legend={[
        { label: 'Loss for each w', color: 'var(--viz-error)', shape: 'line' },
        { label: 'Your model', color: 'var(--primary)', shape: 'circle' },
        { label: 'Tangent line (the slope here)', color: 'var(--viz-highlight)', shape: 'line' },
        { label: 'Which way is downhill', color: 'var(--viz-model)', shape: 'line' },
      ]}
      readout={
        <>
          <div className="grid grid-cols-3 gap-3">
            <Stat label="w" value={w.toFixed(1)} />
            <Stat label="loss" value={loss.toFixed(0)} />
            <Stat label="slope" value={slope.toFixed(0)} className="ring-1 ring-primary" />
          </div>
          <Readout>
            <p>
              At <span className="font-mono">w = {w.toFixed(1)}</span> the slope is <Value>{slope.toFixed(0)}</Value>.{' '}
              {description.words}
            </p>
            {Math.abs(slope) >= 5 ? (
              <p>
                In numbers: nudge <span className="font-mono">w</span> up by 0.01 and the loss changes by about{' '}
                <Value>{(slope * 0.01).toFixed(2)}</Value>.
              </p>
            ) : null}
          </Readout>
        </>
      }
      controls={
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
          description="Moves your model along the loss curve."
          valueText={(v) => `w ${v.toFixed(1)}, slope ${LOSS_BY_W.df(v).toFixed(0)}`}
          onChange={setW}
        />
      }
      footer={
        <>
          <TryThis done={Math.abs(slope) < 5}>Find the spot where the slope is (almost) zero.</TryThis>
          <TryThis done={Math.abs(slope) > 300}>Find a spot where the slope is steeper than 300 (plus or minus).</TryThis>
          <TryThis done={slope > 20}>Find a spot where turning w down would lower the loss.</TryThis>
        </>
      }
    >
      <Plot
        label={`Loss curve. At w = ${w.toFixed(1)} the loss is ${loss.toFixed(0)} and the slope is ${slope.toFixed(0)}.`}
        xDomain={W_DOMAIN}
        yDomain={[0, Y_MAX]}
        xLabel="knob w (cones per degree)"
        yLabel="Loss (MSE)"
        xTicks={6}
        yTickFormat={formatLoss}
        className="touch-pan-y"
      >
        {({ x, y, clipPath, toData, margin, innerWidth, innerHeight }) => {
          const bottom = margin.top + innerHeight
          const arrowY = bottom - 12
          const curvePath =
            d3
              .line<{ w: number; loss: number }>()
              .x((d) => x(d.w))
              .y((d) => y(d.loss))(CURVE) ?? ''
          return (
            <>
              <defs>
                <marker
                  id={markerId}
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M0,0 L10,5 L0,10 z" fill="var(--viz-model)" />
                </marker>
              </defs>
              <rect
                x={margin.left}
                y={margin.top}
                width={innerWidth}
                height={innerHeight}
                fill="transparent"
                className="cursor-ew-resize"
                onPointerDown={(event) => setW(snapW(toData(event.clientX, event.clientY).x))}
              />
              <g clipPath={clipPath} pointerEvents="none">
                <path d={curvePath} fill="none" stroke="var(--viz-error)" strokeWidth={3} />
                <line
                  x1={x(tangent.x1)}
                  y1={y(tangent.y1)}
                  x2={x(tangent.x2)}
                  y2={y(tangent.y2)}
                  stroke="var(--viz-highlight)"
                  strokeWidth={2.5}
                />
              </g>
              <g pointerEvents="none">
                <line
                  x1={x(w)}
                  x2={x(w)}
                  y1={y(loss)}
                  y2={bottom}
                  stroke="var(--viz-axis)"
                  strokeDasharray="3 3"
                />
                {arrowDirection !== 0 ? (
                  <line
                    x1={x(w)}
                    x2={x(w) + arrowDirection * 48}
                    y1={arrowY}
                    y2={arrowY}
                    stroke="var(--viz-model)"
                    strokeWidth={3}
                    markerEnd={`url(#${markerId})`}
                  />
                ) : null}
              </g>
              <DraggablePoint
                label="Your model on the loss curve"
                x={w}
                y={loss}
                axis="x"
                step={0.1}
                constrain={(pt) => {
                  const next = snapW(pt.x)
                  return { x: next, y: LOSS_BY_W.f(next) }
                }}
                onChange={(pt) => setW(pt.x)}
                valueText={(pt) => `w ${pt.x.toFixed(1)}, loss ${pt.y.toFixed(0)}, slope ${LOSS_BY_W.df(pt.x).toFixed(0)}`}
              />
            </>
          )
        }}
      </Plot>
    </Playground>
  )
}
