import * as d3 from 'd3'
import { useId, useMemo, useState } from 'react'

import { Axes } from '../../-start-here-kit/axes'
import { VIZ } from '../../-start-here-kit/colors'
import { Legend } from '../../-start-here-kit/legend'
import { LossChart } from '../../-start-here-kit/loss-chart'
import { ParamSlider } from '../../-start-here-kit/param-slider'
import { Num, Readout } from '../../-start-here-kit/readout'
import { StepControls } from '../../-start-here-kit/step-controls'
import { TryThis } from '../../-start-here-kit/try-this'
import { useChartWidth } from '../../-start-here-kit/use-chart-width'
import { useInterval } from '../../-start-here-kit/use-interval'

import { formatRate, isZigzag, PresetButtons } from './shared'

import { InteractivePanel } from '@/components/ml-explainer'
import { ICE_CREAM_POINTS, REFERENCE_TEMPERATURE } from '@/lib/ml/datasets/ice-cream'
import { descendLine } from '@/lib/ml/gradient-descent'
import { fitLine, meanSquaredError, mseGradient } from '@/lib/ml/simple-line'

const W_DOMAIN: [number, number] = [-4, 14]
const B_DOMAIN: [number, number] = [0, 170]
const BEST = fitLine(ICE_CREAM_POINTS, REFERENCE_TEMPERATURE)
const MIN_LOSS = meanSquaredError(ICE_CREAM_POINTS, BEST.w, BEST.b, REFERENCE_TEMPERATURE)
const START = { w: 0, b: 20 }
const MAX_STEPS = 300
const LEVELS = [65, 80, 110, 160, 250, 400, 650, 1000, 1600, 2500, 4000, 6500]
const PRESETS = [
  { label: 'Too small', value: 0.002 },
  { label: 'Just right', value: 0.02 },
  { label: 'Zig-zag', value: 0.034 },
  { label: 'Too big', value: 0.037 },
]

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

const HEIGHT = 340
const MARGIN = { top: 28, right: 16, bottom: 48, left: 52 }

function inside(w: number, b: number) {
  return w >= W_DOMAIN[0] && w <= W_DOMAIN[1] && b >= B_DOMAIN[0] && b <= B_DOMAIN[1]
}

export default function Bowl2D() {
  const [ref, width] = useChartWidth()
  const [start, setStart] = useState(START)
  const [rate, setRate] = useState(0.02)
  const [steps, setSteps] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [movedStart, setMovedStart] = useState(false)
  const clipId = useId()

  const path = useMemo(
    () => descendLine(ICE_CREAM_POINTS, start, rate, steps, REFERENCE_TEMPERATURE),
    [start, rate, steps],
  )
  const current = path[path.length - 1]
  const gradient = mseGradient(ICE_CREAM_POINTS, current.w, current.b, REFERENCE_TEMPERATURE)
  const offChart = !inside(current.w, current.b) || path.length < steps + 1
  const nearBottom = current.loss < MIN_LOSS * 1.05
  const settled = current.loss < MIN_LOSS + 0.01
  const zigzag = !offChart && isZigzag(path.map((p) => p.w), 4)

  useInterval(
    () => {
      if (offChart || settled || steps >= MAX_STEPS) {
        setPlaying(false)
        return
      }
      setSteps((s) => s + 1)
    },
    playing ? 60 : null,
  )

  const x = d3.scaleLinear().domain(W_DOMAIN).range([MARGIN.left, width - MARGIN.right])
  const y = d3.scaleLinear().domain(B_DOMAIN).range([HEIGHT - MARGIN.bottom, MARGIN.top])
  const projection = d3.geoTransform({
    point(px, py) {
      const w = W_DOMAIN[0] + ((W_DOMAIN[1] - W_DOMAIN[0]) * (px - 0.5)) / (GRID.nx - 1)
      const b = B_DOMAIN[0] + ((B_DOMAIN[1] - B_DOMAIN[0]) * (py - 0.5)) / (GRID.ny - 1)
      this.stream.point(x(w), y(b))
    },
  })
  const geoPath = d3.geoPath(projection)
  const next = { w: current.w - rate * gradient.dw, b: current.b - rate * gradient.db }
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
  const pickStart = (event: React.MouseEvent<SVGSVGElement>) => {
    if (playing) return
    const box = event.currentTarget.getBoundingClientRect()
    const w = Math.round(x.invert(event.clientX - box.left) * 10) / 10
    const b = Math.round(y.invert(event.clientY - box.top))
    if (!inside(w, b)) return
    setMovedStart(true)
    reset({ w, b })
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
        Start: <span className="font-mono">w = {start.w}</span>, <span className="font-mono">b = {start.b}</span>,
        loss <Num>{current.loss.toFixed(0)}</Num>. The gradient is ({gradient.dw.toFixed(1)}, {gradient.db.toFixed(1)}).
        The arrow shows where the first step lands. Press Play.
      </>
    )
  } else {
    story = (
      <>
        Step {steps}: <span className="font-mono">w = {current.w.toFixed(2)}</span>,{' '}
        <span className="font-mono">b = {current.b.toFixed(1)}</span>, loss <Num>{current.loss.toFixed(1)}</Num> (the
        lowest possible is {MIN_LOSS.toFixed(1)}).{' '}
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
    <InteractivePanel
      title="Two knobs: a ball in a bowl"
      description="A map of the loss for every (w, b). Tap the map to choose a start. Then press Play."
    >
      <div className="space-y-5">
        <Legend
          items={[
            { label: 'Contour: same loss along each ring', color: VIZ.error, shape: 'ring' },
            { label: 'Lowest loss', color: VIZ.model, shape: 'dot' },
            { label: 'Path of the ball', color: VIZ.gradient, shape: 'line' },
            { label: 'Next step', color: VIZ.gradient, shape: 'dashed' },
          ]}
        />
        <div ref={ref}>
          <svg
            width={width}
            height={HEIGHT}
            role="img"
            aria-label={`Contour map of the loss. The ball is at w ${current.w.toFixed(2)}, b ${current.b.toFixed(1)}, after ${steps} steps.`}
            className="block max-w-full cursor-crosshair"
            onClick={pickStart}
          >
            <defs>
              <clipPath id={clipId}>
                <rect x={MARGIN.left} y={MARGIN.top} width={width - MARGIN.left - MARGIN.right} height={HEIGHT - MARGIN.top - MARGIN.bottom} />
              </clipPath>
              <marker id={`${clipId}-a`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M0,0 L10,5 L0,10 z" fill={VIZ.gradient} />
              </marker>
            </defs>
            <g clipPath={`url(#${clipId})`}>
              {GRID.contours.map((contour) => (
                <path
                  key={contour.value}
                  d={geoPath(contour) ?? ''}
                  fill={VIZ.error}
                  fillOpacity={0.06}
                  stroke={VIZ.error}
                  strokeOpacity={0.55}
                  strokeWidth={1}
                />
              ))}
            </g>
            <Axes x={x} y={y} xLabel="knob w (cones per degree)" yLabel="knob b (cones on a 20 °C day)" grid={false} />
            <g clipPath={`url(#${clipId})`}>
              <path
                d={d3
                  .line<{ w: number; b: number }>()
                  .x((p) => x(clampW(p.w)))
                  .y((p) => y(clampB(p.b)))(path) ?? ''}
                fill="none"
                stroke={VIZ.gradient}
                strokeWidth={2}
              />
              {path.slice(0, -1).map((p, i) => (
                <circle key={i} cx={x(p.w)} cy={y(p.b)} r={2.5} fill={VIZ.gradient} />
              ))}
              {!offChart && !settled ? (
                <line
                  x1={x(current.w)}
                  y1={y(current.b)}
                  x2={x(clampW(next.w))}
                  y2={y(clampB(next.b))}
                  stroke={VIZ.gradient}
                  strokeWidth={2}
                  strokeDasharray="4 3"
                  markerEnd={`url(#${clipId}-a)`}
                />
              ) : null}
            </g>
            <circle cx={x(BEST.w)} cy={y(BEST.b)} r={5} fill={VIZ.model} stroke="var(--background)" strokeWidth={1.5} />
            <circle
              cx={x(clampW(current.w))}
              cy={y(clampB(current.b))}
              r={8}
              fill={VIZ.ball}
              stroke="var(--background)"
              strokeWidth={2}
            />
          </svg>
        </div>

        <Readout>
          <p>{story}</p>
        </Readout>

        <div className="space-y-3">
          <ParamSlider
            label="Learning rate"
            value={rate}
            min={0.001}
            max={0.04}
            step={0.001}
            format={formatRate}
            onChange={changeRate}
          />
          <PresetButtons presets={PRESETS} value={rate} onPick={changeRate} />
        </div>

        <StepControls
          playing={playing}
          onPlayToggle={() => setPlaying(!playing)}
          onStep={() => setSteps((s) => Math.min(s + 1, MAX_STEPS))}
          onReset={() => reset(START)}
          disabled={offChart || settled}
        />

        <div>
          <p className="text-muted-foreground mb-1 text-xs">Loss after each step (dashed: the lowest possible)</p>
          <LossChart
            losses={path.map((p) => p.loss)}
            floor={MIN_LOSS}
            maxSteps={Math.max(60, steps)}
            height={170}
            label="Loss after each step"
          />
        </div>

        <TryThis
          goals={[
            { id: 'near', label: 'Get within 5% of the lowest loss.', done: nearBottom },
            { id: 'zig', label: 'Find a learning rate where the path zig-zags across the valley.', done: zigzag && steps > 6 },
            { id: 'start', label: 'Tap the map to start from a different corner, and reach the bottom again.', done: movedStart && nearBottom },
          ]}
        />
      </div>
    </InteractivePanel>
  )
}
