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
import { BUMPY_CURVE, describeLearningRate, descend1D, lineLossCurve, type Curve1D } from '@/lib/ml/gradient-descent'
import { fitLine, predictLine } from '@/lib/ml/simple-line'
import { cn } from '@/lib/utils'

const BEST = fitLine(ICE_CREAM_POINTS, REFERENCE_TEMPERATURE)
const MAX_STEPS = 150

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
  { label: 'Too big', value: 0.03 },
  { label: 'Way too big', value: 0.04 },
]

const HEIGHT = 300
const MARGIN = { top: 28, right: 16, bottom: 48, left: 52 }
const SMALL_HEIGHT = 170
const SMALL_MARGIN = { top: 22, right: 12, bottom: 38, left: 40 }

const BEHAVIOR_WORDS = {
  'too-small': { label: 'Too small', tone: 'text-muted-foreground' },
  'just-right': { label: 'Just right', tone: 'text-primary' },
  zigzag: { label: 'Big: zig-zags', tone: 'text-ml-support-vector' },
  diverging: { label: 'Too big: flies off', tone: 'text-destructive' },
} as const

/** The model line for the current w, over the 12 real days. */
function LineInset({ w }: { w: number }) {
  const [ref, width] = useChartWidth()
  const x = d3.scaleLinear().domain([8, 32]).range([SMALL_MARGIN.left, width - SMALL_MARGIN.right])
  const y = d3.scaleLinear().domain([0, 200]).range([SMALL_HEIGHT - SMALL_MARGIN.bottom, SMALL_MARGIN.top])
  const clipId = useId()
  return (
    <div ref={ref}>
      <svg width={width} height={SMALL_HEIGHT} role="img" aria-label={`The model line with w = ${w.toFixed(2)}`} className="block max-w-full">
        <defs>
          <clipPath id={clipId}>
            <rect
              x={SMALL_MARGIN.left}
              y={SMALL_MARGIN.top}
              width={Math.max(0, width - SMALL_MARGIN.left - SMALL_MARGIN.right)}
              height={SMALL_HEIGHT - SMALL_MARGIN.top - SMALL_MARGIN.bottom}
            />
          </clipPath>
        </defs>
        <Axes x={x} y={y} xLabel="°C" yLabel="cones" xTicks={4} yTicks={3} />
        {ICE_CREAM_POINTS.map((p, i) => (
          <circle key={i} cx={x(p.x)} cy={y(p.y)} r={4} fill={VIZ.data} fillOpacity={0.85} />
        ))}
        <line
          x1={x(8)}
          y1={y(predictLine(8, w, BEST.b, REFERENCE_TEMPERATURE))}
          x2={x(32)}
          y2={y(predictLine(32, w, BEST.b, REFERENCE_TEMPERATURE))}
          stroke={VIZ.model}
          strokeWidth={2.5}
          clipPath={`url(#${clipId})`}
        />
      </svg>
    </div>
  )
}

export default function BallOnCurve() {
  const [ref, width] = useChartWidth()
  const [curveKey, setCurveKey] = useState<CurveKey>('bowl')
  const [start, setStart] = useState(CURVES.bowl.start)
  const [rate, setRate] = useState(0.002)
  const [steps, setSteps] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [ranOff, setRanOff] = useState(false)

  const config = CURVES[curveKey]
  const path = useMemo(() => descend1D(config.curve, start, rate, steps), [config, start, rate, steps])
  const current = path[path.length - 1]
  const [d0, d1] = config.domain
  const offChart = current.x < d0 || current.x > d1 || path.length < steps + 1 || current.loss > config.yMax * 1.5
  const atBottom = !offChart && Math.abs(current.slope) < 1 && steps > 0
  const reachedFloor = curveKey === 'bowl' && current.loss < config.minLoss + 1
  const behavior = describeLearningRate(rate, config.curvature)
  const nextStep = -rate * current.slope

  useInterval(
    () => {
      if (offChart || atBottom || steps >= MAX_STEPS) {
        setPlaying(false)
        return
      }
      setSteps((s) => s + 1)
    },
    playing ? 260 : null,
  )

  if (offChart && !ranOff) setRanOff(true)

  const x = d3.scaleLinear().domain(config.domain).range([MARGIN.left, width - MARGIN.right])
  const y = d3.scaleLinear().domain([0, config.yMax]).range([HEIGHT - MARGIN.bottom, MARGIN.top])
  const curvePoints = d3.range(d0, d1 + 0.001, (d1 - d0) / 300)
  const curvePath =
    d3
      .line<number>()
      .x((w) => x(w))
      .y((w) => y(Math.min(config.curve.f(w), config.yMax * 1.2)))(curvePoints) ?? ''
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
  const pickStart = (event: React.MouseEvent<SVGSVGElement>) => {
    if (playing) return
    const box = event.currentTarget.getBoundingClientRect()
    const w = x.invert(event.clientX - box.left)
    if (w < d0 || w > d1) return
    reset(Math.round(w * 10) / 10)
  }

  const direction = nextStep > 0 ? 'right' : 'left'
  let story: React.ReactNode
  if (offChart) {
    story = (
      <>
        Each step jumped further than the last, and the ball left the chart. The learning rate is too big: every
        jump overshoots the valley by more than it started with. Press Reset or pick a smaller rate.
      </>
    )
  } else if (steps === 0) {
    story = (
      <>
        The ball starts at <span className="font-mono">w = {start}</span>. The slope here is{' '}
        <Num>{current.slope.toFixed(1)}</Num>, so the first step will move it{' '}
        <Num>{Math.abs(nextStep).toFixed(2)}</Num> to the {direction} (learning rate × slope). Press Play or 1 step.
      </>
    )
  } else if (atBottom) {
    story =
      curveKey === 'bumpy' && current.loss > 10 ? (
        <>
          The ball stopped at <span className="font-mono">w = {current.x.toFixed(2)}</span>: the slope is zero, so it
          cannot move. But this is <em>not</em> the lowest valley (loss {current.loss.toFixed(0)}; the best is 0).
          Gradient descent only feels the ground under it — it got stuck in a local minimum.
        </>
      ) : (
        <>
          After {steps} steps the ball rests at <span className="font-mono">w = {current.x.toFixed(2)}</span>, where
          the slope is about zero. Loss: <Num>{current.loss.toFixed(1)}</Num>. That is the bottom.
        </>
      )
  } else {
    story = (
      <>
        Step {steps}: <span className="font-mono">w = {current.x.toFixed(2)}</span>, loss{' '}
        <Num>{current.loss.toFixed(1)}</Num>. The slope is <Num>{current.slope.toFixed(1)}</Num>, so the next step
        moves <Num>{Math.abs(nextStep).toFixed(2)}</Num> to the {direction}.{' '}
        {isZigzag(path.map((p) => p.x))
          ? 'The ball keeps jumping over the bottom to the other side — the steps are big.'
          : behavior === 'too-small' && curveKey === 'bowl'
            ? 'It is moving, but slowly: tiny steps.'
            : ''}
      </>
    )
  }

  return (
    <InteractivePanel
      title="Roll the ball downhill"
      description="Each step: measure the slope, then move w against it. Tap the curve to choose where the ball starts."
    >
      <div className="space-y-5">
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

        <Legend
          items={[
            { label: 'Loss for each w', color: VIZ.error, shape: 'line' },
            { label: 'Ball (your model now)', color: VIZ.ball, shape: 'dot' },
            { label: 'Steps taken so far', color: VIZ.gradient, shape: 'dashed' },
          ]}
        />

        <div ref={ref}>
          <svg
            width={width}
            height={HEIGHT}
            role="img"
            aria-label={`${config.name}. Ball at w ${current.x.toFixed(2)}, loss ${current.loss.toFixed(1)}, after ${steps} steps.`}
            className="block max-w-full cursor-pointer"
            onClick={pickStart}
          >
            <Axes x={x} y={y} xLabel="knob w" yLabel="Loss" formatY={d3.format('~s')} />
            <path d={curvePath} fill="none" stroke={VIZ.error} strokeWidth={3} />
            {path.slice(1).map((p, i) => {
              const prev = path[i]
              return (
                <line
                  key={i}
                  x1={x(clampX(prev.x))}
                  y1={y(clampY(prev.loss))}
                  x2={x(clampX(p.x))}
                  y2={y(clampY(p.loss))}
                  stroke={VIZ.gradient}
                  strokeWidth={1.5}
                  strokeDasharray="4 3"
                  opacity={0.4 + (0.6 * (i + 1)) / path.length}
                />
              )
            })}
            {path.slice(0, -1).map((p, i) => (
              <circle key={i} cx={x(clampX(p.x))} cy={y(clampY(p.loss))} r={3} fill={VIZ.gradient} />
            ))}
            <circle
              cx={x(clampX(current.x))}
              cy={y(clampY(current.loss))}
              r={9}
              fill={VIZ.ball}
              stroke="var(--background)"
              strokeWidth={2}
              className="transition-[cx,cy] duration-200 ease-out motion-reduce:transition-none"
            />
            {offChart ? (
              <text x={width / 2} y={MARGIN.top + 14} textAnchor="middle" className="fill-destructive text-xs font-semibold">
                The ball flew off the chart!
              </text>
            ) : null}
          </svg>
        </div>

        <Readout>
          <p>{story}</p>
        </Readout>

        <div className="space-y-3">
          <ParamSlider
            label="Learning rate (step size)"
            value={rate}
            min={0.0005}
            max={0.045}
            step={0.0005}
            format={formatRate}
            valueText={(v) => `${formatRate(v)}, ${BEHAVIOR_WORDS[describeLearningRate(v, config.curvature)].label}`}
            onChange={changeRate}
            hint={
              <>
                For this curve:{' '}
                <span className={cn('font-semibold', BEHAVIOR_WORDS[behavior].tone)}>{BEHAVIOR_WORDS[behavior].label}</span>
              </>
            }
          />
          <PresetButtons presets={PRESETS} value={rate} onPick={changeRate} />
        </div>

        <StepControls
          playing={playing}
          onPlayToggle={() => setPlaying(!playing)}
          onStep={() => setSteps((s) => Math.min(s + 1, MAX_STEPS))}
          onReset={() => reset()}
          disabled={offChart || atBottom}
        />

        <div className={cn('grid gap-4', curveKey === 'bowl' && 'md:grid-cols-2')}>
          <div className="min-w-0">
            <p className="text-muted-foreground mb-1 text-xs">Loss after each step</p>
            <LossChart
              losses={path.map((p) => p.loss)}
              floor={config.minLoss}
              maxSteps={Math.max(20, steps)}
              height={170}
              label="Loss after each step"
            />
          </div>
          {curveKey === 'bowl' ? (
            <div className="min-w-0">
              <p className="text-muted-foreground mb-1 text-xs">
                The model line right now (<span className="font-mono">w = {current.x.toFixed(2)}</span>)
              </p>
              <LineInset w={clampX(current.x)} />
            </div>
          ) : null}
        </div>

        <TryThis
          goals={[
            {
              id: 'fast',
              label: 'On the ice-cream bowl, reach the bottom (loss within 1 of the lowest) in 10 steps or fewer.',
              done: reachedFloor && steps <= 10,
            },
            { id: 'fly', label: 'Make the learning rate so big that the ball flies off the chart.', done: ranOff },
            {
              id: 'stuck',
              label: 'On the bumpy loss, get the ball stuck in a valley that is not the lowest one.',
              done: curveKey === 'bumpy' && atBottom && current.loss > 10,
            },
          ]}
        />
      </div>
    </InteractivePanel>
  )
}
