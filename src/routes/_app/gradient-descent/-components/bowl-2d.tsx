import * as d3 from 'd3'
import { useId, useState } from 'react'

import { BEHAVIOR_WORDS, formatRate, isZigzag, LossTrace, PresetButtons } from './shared'

import { Playground, Readout, TryThis, Value } from '@/components/lesson'
import { DraggablePoint, ParamSlider, Plot, StepControls, useStepLoop } from '@/components/viz'
import { ICE_CREAM_POINTS, REFERENCE_TEMPERATURE } from '@/lib/ml/datasets/ice-cream'
import { describeLearningRate, descendLine } from '@/lib/ml/gradient-descent'
import { fitLine, meanSquaredError, mseGradient } from '@/lib/ml/simple-line'

const W_DOMAIN: [number, number] = [-4, 14]
const B_DOMAIN: [number, number] = [0, 170]
const BEST = fitLine(ICE_CREAM_POINTS, REFERENCE_TEMPERATURE)
const MIN_LOSS = meanSquaredError(ICE_CREAM_POINTS, BEST.w, BEST.b, REFERENCE_TEMPERATURE)
const START = { w: 0, b: 20 }
const DEFAULT_RATE = 0.02
const MAX_STEPS = 300
const LEVELS = [65, 80, 110, 160, 250, 400, 650, 1000, 1600, 2500, 4000, 6500]
const PRESETS = [
  { label: 'Too small', value: 0.002 },
  { label: 'Just right', value: 0.02 },
  { label: 'Zig-zags', value: 0.034 },
  { label: 'Flies off', value: 0.037 },
]
/** Curvature of the bowl in the steep w direction. It sets the largest safe learning rate. */
const W_CURVATURE = 2 * d3.mean(ICE_CREAM_POINTS, (p) => (p.x - REFERENCE_TEMPERATURE) ** 2)!

/** Loss on a grid over (w, b), contoured once. */
const GRID = (() => {
  const nx = 90
  const ny = 90
  const values = new Array<number>(nx * ny)
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const w = W_DOMAIN[0] + ((W_DOMAIN[1] - W_DOMAIN[0]) * i) / (nx - 1)
      const b = B_DOMAIN[0] + ((B_DOMAIN[1] - B_DOMAIN[0]) * j) / (ny - 1)
      values[j * nx + i] = meanSquaredError(ICE_CREAM_POINTS, w, b, REFERENCE_TEMPERATURE)
    }
  }
  return { nx, ny, contours: d3.contours().size([nx, ny]).thresholds(LEVELS)(values) }
})()

function inside(w: number, b: number) {
  return w >= W_DOMAIN[0] && w <= W_DOMAIN[1] && b >= B_DOMAIN[0] && b <= B_DOMAIN[1]
}

/** Everything the widget shows after `steps` steps. Pure, so the tick handler can look one step ahead. */
function simulate(start: { w: number; b: number }, rate: number, steps: number) {
  const path = descendLine(ICE_CREAM_POINTS, start, rate, steps, REFERENCE_TEMPERATURE)
  const current = path[path.length - 1]
  const offChart = !inside(current.w, current.b) || path.length < steps + 1
  const settled = current.loss < MIN_LOSS + 0.01
  return { path, current, offChart, settled }
}

export default function Bowl2D() {
  const [start, setStart] = useState(START)
  const [rate, setRate] = useState(DEFAULT_RATE)
  const [steps, setSteps] = useState(0)
  const markerId = `${useId().replace(/:/g, '')}-arrow`

  const { path, current, offChart, settled } = simulate(start, rate, steps)
  const gradient = mseGradient(ICE_CREAM_POINTS, current.w, current.b, REFERENCE_TEMPERATURE)
  const nearBottom = current.loss < MIN_LOSS * 1.05
  const behavior = describeLearningRate(rate, W_CURVATURE)
  // Small sign flips also happen at safe rates; only call it a zig-zag when each step overshoots by a lot.
  const zigzag = !offChart && behavior === 'zigzag' && isZigzag(path.map((p) => p.w), 4)
  const finished = offChart || settled || steps >= MAX_STEPS
  const movedStart = Math.abs(start.w - START.w) >= 2 || Math.abs(start.b - START.b) >= 20
  const next = { w: current.w - rate * gradient.dw, b: current.b - rate * gradient.db }

  /** Takes one step. Returns false when the run is over (off the map, settled, or out of steps). */
  const advance = () => {
    if (finished) return false
    const nextSteps = steps + 1
    const after = simulate(start, rate, nextSteps)
    setSteps(nextSteps)
    return !(after.offChart || after.settled || nextSteps >= MAX_STEPS)
  }

  const { playing, setPlaying } = useStepLoop({ onTick: advance, intervalMs: 60 })

  const clampW = (w: number) => Math.max(W_DOMAIN[0], Math.min(W_DOMAIN[1], w))
  const clampB = (b: number) => Math.max(B_DOMAIN[0], Math.min(B_DOMAIN[1], b))

  const reset = (nextStart = start) => {
    setPlaying(false)
    setSteps(0)
    setStart(nextStart)
  }
  const changeRate = (value: number) => {
    setRate(value)
    setPlaying(false)
    setSteps(0)
  }
  const resetAll = () => {
    reset(START)
    setRate(DEFAULT_RATE)
  }

  let story: React.ReactNode
  if (offChart) {
    story = (
      <>
        The path left the map. In the <span className="font-mono">w</span> direction the bowl is steep, and this
        learning rate makes each jump across it bigger than the last.
      </>
    )
  } else if (steps === 0) {
    story = (
      <>
        Start: <Value>w = {start.w}</Value>, <Value>b = {start.b}</Value>, loss <Value>{current.loss.toFixed(0)}</Value>.
        The gradient is <Value>({gradient.dw.toFixed(1)}, {gradient.db.toFixed(1)})</Value>. The arrow shows where the
        first step lands. Press Play.
      </>
    )
  } else {
    story = (
      <>
        Step {steps}: <Value>w = {current.w.toFixed(2)}</Value>, <Value>b = {current.b.toFixed(1)}</Value>, loss{' '}
        <Value>{current.loss.toFixed(1)}</Value> (the lowest possible is {MIN_LOSS.toFixed(1)}).{' '}
        {settled
          ? 'The ball has reached the bottom of the bowl.'
          : zigzag
            ? 'The path zig-zags across the steep walls of the valley while it creeps along the floor.'
            : Math.abs(gradient.dw) > 5 * Math.abs(gradient.db)
              ? 'Most of the downhill push is still in the w direction.'
              : 'Now the slope is mostly in the b direction: the ball walks along the flat valley floor.'}
      </>
    )
  }

  return (
    <Playground
      title="Two knobs: a ball in a bowl"
      description="A map of the loss for every (w, b). Tap the map, or move the start point with the arrow keys. Then press Play."
      onReset={resetAll}
      legend={[
        { label: 'Contour: same loss along each ring', color: 'var(--viz-error)', shape: 'ring' },
        { label: 'Lowest loss', color: 'var(--viz-model)', shape: 'circle' },
        { label: 'Path of the ball', color: 'var(--viz-gradient)', shape: 'line' },
        { label: 'Next step', color: 'var(--viz-gradient)', shape: 'dashed' },
      ]}
      readout={
        <Readout>
          <p>{story}</p>
        </Readout>
      }
      controls={
        <>
          <ParamSlider
            label="Learning rate"
            value={rate}
            min={0.001}
            max={0.04}
            step={0.001}
            format={formatRate}
            valueText={(v) => `${formatRate(v)}, ${BEHAVIOR_WORDS[describeLearningRate(v, W_CURVATURE)].label}`}
            onChange={changeRate}
            description={
              <>
                How far each step moves against the gradient. For the steep <span className="font-mono">w</span>{' '}
                direction: <span className={BEHAVIOR_WORDS[behavior].tone}>{BEHAVIOR_WORDS[behavior].label}</span>
              </>
            }
          />
          <PresetButtons presets={PRESETS} value={rate} onPick={changeRate} />
          <StepControls
            className="sm:col-span-2"
            playing={playing}
            onPlayingChange={setPlaying}
            onStep={() => {
              advance()
            }}
            onReset={() => reset(START)}
            step={steps}
            finished={finished}
          />
          <div className="min-w-0 sm:col-span-2">
            <p className="text-muted-foreground mb-1 text-xs">Loss after each step (dashed: the lowest possible)</p>
            <LossTrace
              values={path.map((p) => p.loss)}
              floor={MIN_LOSS}
              maxSteps={Math.max(60, steps)}
              label="Loss after each step"
            />
          </div>
        </>
      }
      footer={
        <>
          <TryThis done={nearBottom}>Get within 5% of the lowest loss.</TryThis>
          <TryThis done={zigzag && steps > 6}>Find a learning rate where the path zig-zags across the valley.</TryThis>
          <TryThis done={movedStart && steps > 0 && nearBottom}>
            Move the start to a different corner (tap the map, or focus the start point and use the arrow keys), and
            reach the bottom again.
          </TryThis>
        </>
      }
    >
      <Plot
        label={`Contour map of the loss. The ball is at w ${current.w.toFixed(2)}, b ${current.b.toFixed(1)}, after ${steps} steps. Click to choose a start.`}
        xDomain={W_DOMAIN}
        yDomain={B_DOMAIN}
        xLabel="knob w (cones per degree)"
        yLabel="knob b (cones on a 20 °C day)"
        xTicks={6}
        grid={false}
        aspectRatio={1.5}
        minHeight={300}
        maxHeight={400}
        className="cursor-crosshair touch-manipulation"
      >
        {({ x, y, clipPath, toData, margin, innerWidth, innerHeight }) => {
          const geoPath = d3.geoPath(
            d3.geoTransform({
              point(px, py) {
                const w = W_DOMAIN[0] + ((W_DOMAIN[1] - W_DOMAIN[0]) * (px - 0.5)) / (GRID.nx - 1)
                const b = B_DOMAIN[0] + ((B_DOMAIN[1] - B_DOMAIN[0]) * (py - 0.5)) / (GRID.ny - 1)
                this.stream.point(x(w), y(b))
              },
            }),
          )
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
                  <path d="M0,0 L10,5 L0,10 z" fill="var(--viz-gradient)" />
                </marker>
              </defs>
              <rect
                x={margin.left}
                y={margin.top}
                width={innerWidth}
                height={innerHeight}
                fill="transparent"
                onClick={(event) => {
                  if (playing) return
                  const point = toData(event.clientX, event.clientY)
                  const w = Math.round(point.x * 10) / 10
                  const b = Math.round(point.y)
                  if (!inside(w, b)) return
                  reset({ w, b })
                }}
              />
              <g pointerEvents="none">
                <g clipPath={clipPath}>
                  {GRID.contours.map((contour) => (
                    <path
                      key={contour.value}
                      d={geoPath(contour) ?? ''}
                      fill="var(--viz-error)"
                      fillOpacity={0.06}
                      stroke="var(--viz-error)"
                      strokeOpacity={0.55}
                      strokeWidth={1}
                    />
                  ))}
                </g>
                <g clipPath={clipPath}>
                  <path
                    d={
                      d3
                        .line<{ w: number; b: number }>()
                        .x((p) => x(p.w))
                        .y((p) => y(p.b))(path) ?? ''
                    }
                    fill="none"
                    stroke="var(--viz-gradient)"
                    strokeWidth={2}
                  />
                  {path.slice(0, -1).map((p, i) => (
                    <circle key={i} cx={x(p.w)} cy={y(p.b)} r={2.5} fill="var(--viz-gradient)" />
                  ))}
                  {!offChart && !settled ? (
                    <line
                      x1={x(current.w)}
                      y1={y(current.b)}
                      x2={x(next.w)}
                      y2={y(next.b)}
                      stroke="var(--viz-gradient)"
                      strokeWidth={2}
                      strokeDasharray="4 3"
                      markerEnd={`url(#${markerId})`}
                    />
                  ) : null}
                </g>
                <circle
                  cx={x(BEST.w)}
                  cy={y(BEST.b)}
                  r={5}
                  fill="var(--viz-model)"
                  stroke="var(--background)"
                  strokeWidth={1.5}
                />
                {steps > 0 ? (
                  <circle
                    cx={x(clampW(current.w))}
                    cy={y(clampB(current.b))}
                    r={8}
                    fill="var(--primary)"
                    stroke="var(--background)"
                    strokeWidth={2}
                  />
                ) : null}
              </g>
              <DraggablePoint
                label="Start point"
                x={start.w}
                y={start.b}
                step={[0.5, 5]}
                radius={steps > 0 ? 6 : 8}
                color={steps > 0 ? 'var(--viz-gradient)' : 'var(--primary)'}
                valueText={(p) => `start at w ${p.x.toFixed(1)}, b ${p.y.toFixed(0)}`}
                onChange={(p) => {
                  if (playing) return
                  reset({ w: Math.round(p.x * 10) / 10, b: Math.round(p.y) })
                }}
              />
            </>
          )
        }}
      </Plot>
    </Playground>
  )
}
