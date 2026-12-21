import * as d3 from 'd3'
import { useState } from 'react'

import { BEHAVIOR_WORDS, type BehaviorKey, formatRate, isZigzag, LossTrace, PresetButtons } from './shared'

import { Playground, Readout, TryThis, Value } from '@/components/lesson'
import { ParamSlider, Plot, StepControls, useStepLoop } from '@/components/viz'
import { ICE_CREAM_POINTS, REFERENCE_TEMPERATURE } from '@/lib/ml/datasets/ice-cream'
import { BUMPY_CURVE, describeLearningRate, descend1D, lineLossCurve, type Curve1D } from '@/lib/ml/gradient-descent'
import { fitLine, predictLine } from '@/lib/ml/simple-line'
import { cn } from '@/lib/utils'

const BEST = fitLine(ICE_CREAM_POINTS, REFERENCE_TEMPERATURE)
const MAX_STEPS = 150
const DEFAULT_RATE = 0.002

type CurveKey = 'bowl' | 'bumpy'

type CurveConfig = {
  name: string
  curve: Curve1D
  domain: [number, number]
  yMax: number
  start: number
  minLoss: number
  /** Second derivative at the lowest point. */
  curvature: number
}

const CURVES: Record<CurveKey, CurveConfig> = {
  bowl: {
    name: 'Ice-cream loss (a bowl)',
    curve: lineLossCurve(ICE_CREAM_POINTS, 'w', BEST.b, REFERENCE_TEMPERATURE),
    domain: [-3, 14],
    yMax: 2200,
    start: 0,
    minLoss: lineLossCurve(ICE_CREAM_POINTS, 'w', BEST.b, REFERENCE_TEMPERATURE).f(BEST.w),
    curvature: 2 * d3.mean(ICE_CREAM_POINTS, (p) => (p.x - REFERENCE_TEMPERATURE) ** 2)!,
  },
  bumpy: {
    name: 'A bumpy loss (made up)',
    curve: BUMPY_CURVE,
    domain: [0, 12],
    yMax: 130,
    start: 4,
    minLoss: 0,
    curvature: 63.6,
  },
}

const PRESETS = [
  { label: 'Too small', value: 0.002 },
  { label: 'Just right', value: 0.01 },
  { label: 'Zig-zags', value: 0.03 },
  { label: 'Flies off', value: 0.04 },
]

/**
 * Words for a learning rate on one curve. The bumpy curve is a gentle bowl (curvature 6) with
 * ripples on top, so a rate that is too big for one ripple only throws the ball into the next one.
 */
function behaviorFor(key: CurveKey, rate: number): BehaviorKey {
  const behavior = describeLearningRate(rate, CURVES[key].curvature)
  return key === 'bumpy' && behavior === 'diverging' ? 'bouncing' : behavior
}

/** Everything the widget shows after `steps` steps. Pure, so the tick handler can look one step ahead. */
function simulate(config: CurveConfig, start: number, rate: number, steps: number) {
  const path = descend1D(config.curve, start, rate, steps)
  const current = path[path.length - 1]
  const [d0, d1] = config.domain
  const offChart = current.x < d0 || current.x > d1 || path.length < steps + 1 || current.loss > config.yMax * 1.5
  const atBottom = !offChart && Math.abs(current.slope) < 1 && steps > 0
  return { path, current, offChart, atBottom }
}

/** The model line for the current w, over the 12 real days. */
function LineInset({ w }: { w: number }) {
  return (
    <Plot
      label={`The model line with w = ${w.toFixed(2)}`}
      xDomain={[8, 32]}
      yDomain={[0, 200]}
      xLabel="°C"
      yLabel="cones"
      xTicks={4}
      yTicks={3}
      aspectRatio={2.6}
      minHeight={160}
      maxHeight={180}
    >
      {({ x, y, clipPath }) => (
        <g aria-hidden="true">
          {ICE_CREAM_POINTS.map((p, i) => (
            <circle key={i} cx={x(p.x)} cy={y(p.y)} r={4} fill="var(--viz-data)" fillOpacity={0.85} />
          ))}
          <line
            x1={x(8)}
            y1={y(predictLine(8, w, BEST.b, REFERENCE_TEMPERATURE))}
            x2={x(32)}
            y2={y(predictLine(32, w, BEST.b, REFERENCE_TEMPERATURE))}
            stroke="var(--viz-model)"
            strokeWidth={2.5}
            clipPath={clipPath}
          />
        </g>
      )}
    </Plot>
  )
}

export default function BallOnCurve() {
  const [curveKey, setCurveKey] = useState<CurveKey>('bowl')
  const [start, setStart] = useState(CURVES.bowl.start)
  const [rate, setRate] = useState(DEFAULT_RATE)
  const [steps, setSteps] = useState(0)
  const [ranOff, setRanOff] = useState(false)
  const [speed, setSpeed] = useState(1)

  const config = CURVES[curveKey]
  const { path, current, offChart, atBottom } = simulate(config, start, rate, steps)
  const [d0, d1] = config.domain
  const reachedFloor = curveKey === 'bowl' && current.loss < config.minLoss + 1
  const behavior = behaviorFor(curveKey, rate)
  const nextStep = -rate * current.slope
  const finished = offChart || atBottom || steps >= MAX_STEPS

  /** Takes one step. Returns false when the run is over (off the chart, at the bottom, or out of steps). */
  const advance = () => {
    if (finished) return false
    const next = steps + 1
    const after = simulate(config, start, rate, next)
    setSteps(next)
    if (after.offChart) setRanOff(true)
    return !(after.offChart || after.atBottom || next >= MAX_STEPS)
  }

  const { playing, setPlaying } = useStepLoop({ onTick: advance, intervalMs: 260, speed })

  const clampX = (w: number) => Math.max(d0, Math.min(d1, w))
  const clampY = (l: number) => Math.min(l, config.yMax)

  const reset = (nextStart = start) => {
    setPlaying(false)
    setSteps(0)
    setStart(nextStart)
  }
  const changeCurve = (key: CurveKey) => {
    setCurveKey(key)
    setPlaying(false)
    setSteps(0)
    setStart(CURVES[key].start)
  }
  const changeRate = (value: number) => {
    setRate(value)
    setPlaying(false)
    setSteps(0)
  }
  const resetAll = () => {
    changeCurve('bowl')
    setRate(DEFAULT_RATE)
    setRanOff(false)
    setSpeed(1)
  }

  const direction = nextStep > 0 ? 'right' : 'left'
  let story: React.ReactNode
  if (offChart) {
    story = (
      <>
        {path.length <= 2
          ? 'One step jumped right over the valley and off the chart.'
          : 'Each step jumped further than the last, and the ball left the chart.'}{' '}
        The learning rate is too big: every jump overshoots the valley by more than it started with. Press Reset or
        pick a smaller rate.
      </>
    )
  } else if (steps === 0) {
    story = (
      <>
        The ball starts at <Value>w = {start}</Value>. The slope here is <Value>{current.slope.toFixed(1)}</Value>, so
        the first step will move it <Value>{Math.abs(nextStep).toFixed(2)}</Value> to the {direction} (learning rate ×
        slope). Press Play or Step.
      </>
    )
  } else if (atBottom) {
    story =
      curveKey === 'bumpy' && current.loss > 10 ? (
        <>
          The ball stopped at <Value>w = {current.x.toFixed(2)}</Value>: the slope is zero, so it cannot move. But
          this is <em>not</em> the lowest valley (loss {current.loss.toFixed(0)}; the best is 0). Gradient descent
          only feels the ground under it — it got stuck in a local minimum.
        </>
      ) : (
        <>
          After {steps} steps the ball rests at <Value>w = {current.x.toFixed(2)}</Value>, where the slope is about
          zero. Loss: <Value>{current.loss.toFixed(1)}</Value>. That is the bottom.
        </>
      )
  } else {
    story = (
      <>
        Step {steps}: <Value>w = {current.x.toFixed(2)}</Value>, loss <Value>{current.loss.toFixed(1)}</Value>. The
        slope is <Value>{current.slope.toFixed(1)}</Value>, so the next step moves{' '}
        <Value>{Math.abs(nextStep).toFixed(2)}</Value> to the {direction}.{' '}
        {(behavior === 'zigzag' || behavior === 'bouncing') && isZigzag(path.map((p) => p.x))
          ? 'The ball keeps jumping over the bottom to the other side — the steps are big.'
          : behavior === 'too-small' && curveKey === 'bowl'
            ? 'It is moving, but slowly: tiny steps.'
            : ''}
      </>
    )
  }

  return (
    <Playground
      title="Roll the ball downhill"
      description="Each step: measure the slope, then move w against it. Tap the curve to choose where the ball starts."
      onReset={resetAll}
      legend={[
        { label: 'Loss for each w', color: 'var(--viz-error)', shape: 'line' },
        { label: 'Ball (your model now)', color: 'var(--primary)', shape: 'circle' },
        { label: 'Steps taken so far', color: 'var(--viz-gradient)', shape: 'dashed' },
      ]}
      readout={
        <Readout>
          <p>{story}</p>
        </Readout>
      }
      controls={
        <>
          <ParamSlider
            label="Learning rate (step size)"
            value={rate}
            min={0.0005}
            max={0.045}
            step={0.0005}
            format={formatRate}
            valueText={(v) => `${formatRate(v)}, ${BEHAVIOR_WORDS[behaviorFor(curveKey, v)].label}`}
            onChange={changeRate}
            description={
              <>
                How far each step moves, as a multiple of the slope. For this curve:{' '}
                <span className={cn('font-semibold', BEHAVIOR_WORDS[behavior].tone)}>{BEHAVIOR_WORDS[behavior].label}</span>
              </>
            }
          />
          <PresetButtons presets={PRESETS} value={rate} onPick={changeRate} />
          <ParamSlider
            label="Start at w"
            value={start}
            min={d0}
            max={d1}
            step={0.1}
            format={(v) => v.toFixed(1)}
            description="Where the ball starts. You can also tap the curve."
            disabled={playing}
            onChange={(v) => reset(Math.round(v * 10) / 10)}
          />
          <StepControls
            className="sm:col-span-2"
            playing={playing}
            onPlayingChange={setPlaying}
            onStep={() => {
              advance()
            }}
            onReset={() => reset()}
            step={steps}
            finished={finished}
            speed={speed}
            onSpeedChange={setSpeed}
          />
          <div className={cn('grid gap-4 sm:col-span-2', curveKey === 'bowl' && 'md:grid-cols-2')}>
            <div className="min-w-0">
              <p className="text-muted-foreground mb-1 text-xs">Loss after each step</p>
              <LossTrace
                values={path.map((p) => p.loss)}
                floor={config.minLoss}
                maxSteps={Math.max(20, steps)}
                label="Loss after each step"
              />
            </div>
            {curveKey === 'bowl' ? (
              <div className="min-w-0">
                <p className="text-muted-foreground mb-1 text-xs">
                  The model line right now (<span className="tabular">w = {current.x.toFixed(2)}</span>)
                </p>
                <LineInset w={clampX(current.x)} />
              </div>
            ) : null}
          </div>
        </>
      }
      footer={
        <>
          <TryThis done={reachedFloor && steps > 0 && steps <= 10}>
            On the ice-cream bowl, reach the bottom (loss within 1 of the lowest) in 10 steps or fewer.
          </TryThis>
          <TryThis done={ranOff}>Make the learning rate so big that the ball flies off the chart.</TryThis>
          <TryThis done={curveKey === 'bumpy' && atBottom && current.loss > 10}>
            On the bumpy loss, get the ball stuck in a valley that is not the lowest one.
          </TryThis>
        </>
      }
    >
      <div className="flex flex-col gap-3">
        <div role="radiogroup" aria-label="Which loss curve" className="flex flex-wrap gap-1.5">
          {(Object.keys(CURVES) as CurveKey[]).map((key) => (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={curveKey === key}
              onClick={() => changeCurve(key)}
              className={cn(
                'border-border focus-visible:ring-ring/50 min-h-9 rounded-full border px-3 text-sm outline-none focus-visible:ring-3',
                curveKey === key ? 'bg-primary text-primary-foreground border-primary' : 'hover:bg-muted',
              )}
            >
              {CURVES[key].name}
            </button>
          ))}
        </div>

        <Plot
          label={`${config.name}. Ball at w ${current.x.toFixed(2)}, loss ${current.loss.toFixed(1)}, after ${steps} steps. Click to choose where the ball starts.`}
          xDomain={config.domain}
          yDomain={[0, config.yMax]}
          xLabel="knob w"
          yLabel="Loss"
          xTicks={6}
          yTickFormat={d3.format('~s')}
          aspectRatio={1.9}
          minHeight={260}
          maxHeight={320}
          className="cursor-pointer touch-manipulation"
        >
          {({ x, y, clipPath, toData, margin, innerWidth, innerHeight }) => (
            <>
              <rect
                x={margin.left}
                y={margin.top}
                width={innerWidth}
                height={innerHeight}
                fill="transparent"
                onClick={(event) => {
                  if (playing) return
                  const w = toData(event.clientX, event.clientY).x
                  if (w < d0 || w > d1) return
                  reset(Math.round(w * 10) / 10)
                }}
              />
              <g pointerEvents="none">
                <path
                  d={
                    d3
                      .line<number>()
                      .x((w) => x(w))
                      .y((w) => y(config.curve.f(w)))(d3.range(d0, d1 + 0.001, (d1 - d0) / 300)) ?? ''
                  }
                  fill="none"
                  stroke="var(--viz-error)"
                  strokeWidth={3}
                  clipPath={clipPath}
                />
                <g clipPath={clipPath}>
                  {path.slice(1).map((p, i) => {
                    const prev = path[i]
                    return (
                      <line
                        key={i}
                        x1={x(prev.x)}
                        y1={y(prev.loss)}
                        x2={x(p.x)}
                        y2={y(p.loss)}
                        stroke="var(--viz-gradient)"
                        strokeWidth={1.5}
                        strokeDasharray="4 3"
                        opacity={0.4 + (0.6 * (i + 1)) / path.length}
                      />
                    )
                  })}
                  {path.slice(0, -1).map((p, i) => (
                    <circle key={i} cx={x(p.x)} cy={y(p.loss)} r={3} fill="var(--viz-gradient)" />
                  ))}
                </g>
                <circle
                  cx={x(clampX(current.x))}
                  cy={y(clampY(current.loss))}
                  r={9}
                  fill="var(--primary)"
                  stroke="var(--background)"
                  strokeWidth={2}
                  className="transition-[cx,cy] duration-200 ease-out motion-reduce:transition-none"
                />
                {offChart ? (
                  <text
                    x={margin.left + innerWidth / 2}
                    y={margin.top + 14}
                    textAnchor="middle"
                    className="fill-destructive text-xs font-semibold"
                  >
                    The ball flew off the chart!
                  </text>
                ) : null}
              </g>
            </>
          )}
        </Plot>
      </div>
    </Playground>
  )
}
