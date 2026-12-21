import { ShuffleIcon } from 'lucide-react'
import { useMemo, useState } from 'react'

import { BatchSizePicker } from './batch-size-picker'
import { BEST, DAY_COUNT, formatCount, lossAt, MANY_DAYS, MIN_LOSS } from './data'

import { Playground, Readout, Stat, TryThis, Value } from '@/components/lesson'
import { Button } from '@/components/ui/button'
import { Heatmap2D, ParamSlider, Plot, StepControls, surfaceFill, useStepLoop } from '@/components/viz'
import { REFERENCE_TEMPERATURE } from '@/lib/ml/datasets/ice-cream'
import { descendLineMiniBatch, type Step2D } from '@/lib/ml/gradient-descent'

const SIZES = [1, 10, 30, 300] as const
type Size = (typeof SIZES)[number]
const START = { w: 0, b: 20 }
/** Every run gets the same budget: 20 passes over the 300 days. */
const BUDGET = 20 * DAY_COUNT
/** Examples added per animation tick, so every batch size runs at the same "speed in examples". */
const EXAMPLES_PER_TICK = 60
const CLOSE = MIN_LOSS * 1.05
/** "Settled" = the last epoch of the budget averages within 10% of the best loss. */
const SETTLED = MIN_LOSS * 1.1
const W_DOMAIN: [number, number] = [-2, 12]
const B_DOMAIN: [number, number] = [0, 160]
const LOSS_CAP = 1200
const LEVELS = [1.05, 1.5, 3, 6, 12, 24, 48].map((k) => MIN_LOSS * k)

function run(size: number, rate: number, seed: number) {
  return descendLineMiniBatch(MANY_DAYS, START, rate, Math.ceil(BUDGET / size), size, seed, REFERENCE_TEMPERATURE)
}

function sizeLabel(size: Size) {
  return size === DAY_COUNT ? `${size} (all)` : String(size)
}

function pathD(points: Step2D[], x: (v: number) => number, y: (v: number) => number) {
  return points.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(p.w).toFixed(1)},${y(p.b).toFixed(1)}`).join('')
}

function lossD(points: Step2D[], x: (v: number) => number, y: (v: number) => number) {
  return points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${x(p.examplesSeen).toFixed(1)},${y(Math.min(p.loss, LOSS_CAP * 4)).toFixed(1)}`)
    .join('')
}

export default function BatchRace() {
  const [size, setSize] = useState<Size>(1)
  const [rate, setRate] = useState(0.01)
  const [seed, setSeed] = useState(1)
  const [budget, setBudget] = useState(0)
  const [speed, setSpeed] = useState(1)
  // Goals that need memory of something that happened, set where it happens.
  const [ranFullBatch, setRanFullBatch] = useState(false)
  const [blewUpSingle, setBlewUpSingle] = useState(false)

  const path = useMemo(() => run(size, rate, seed), [size, rate, seed])
  const fullPath = useMemo(() => run(DAY_COUNT, rate, seed), [rate, seed])
  const plannedSteps = Math.ceil(BUDGET / size)
  const blewUp = path.length - 1 < plannedSteps
  const stepsDone = Math.min(path.length - 1, Math.floor(budget / size))
  const current = path[stepsDone]
  const shown = path.slice(0, stepsDone + 1)
  const fullShown = fullPath.slice(0, Math.min(fullPath.length, Math.floor(budget / DAY_COUNT) + 1))
  const flewOff = blewUp && Math.floor(budget / size) > path.length - 1
  const finished = budget >= BUDGET || flewOff
  const firstClose = path.find((p) => p.loss < CLOSE)
  const reachedClose = firstClose !== undefined && firstClose.examplesSeen <= budget
  const epochs = current.examplesSeen / DAY_COUNT
  // One lucky step near the bottom is not enough: average the loss over the last epoch of the budget.
  const lastEpoch = shown.filter((p) => p.examplesSeen > BUDGET - DAY_COUNT)
  const lastEpochLoss = lastEpoch.length ? lastEpoch.reduce((sum, p) => sum + p.loss, 0) / lastEpoch.length : Infinity

  const advance = (examples: number) => {
    const next = Math.min(BUDGET, budget + examples)
    setBudget(next)
    const flew = blewUp && Math.floor(next / size) > path.length - 1
    if (size === DAY_COUNT && next >= BUDGET) setRanFullBatch(true)
    if (size === 1 && flew) setBlewUpSingle(true)
    return next < BUDGET && !flew
  }

  const { playing, setPlaying } = useStepLoop({
    intervalMs: 120,
    speed,
    onTick: () => advance(EXAMPLES_PER_TICK),
  })

  const restart = () => {
    setPlaying(false)
    setBudget(0)
  }

  const status = flewOff
    ? 'The steps grew until the model flew off the map. One example at a time is so noisy that this learning rate is too big for it. Lower the rate, or use bigger batches.'
    : current.loss < CLOSE
      ? 'The model is within 5% of the best possible line.'
      : size === 1 && stepsDone > 300
        ? 'It got near the bottom fast, but each single-day step kicks it around, so it keeps bouncing.'
        : size === DAY_COUNT
          ? 'Every step reads all 300 days: smooth and exact, but each step is expensive, so it has taken few steps.'
          : budget === 0
            ? 'Press Play. Every batch size gets the same budget: 6,000 examples read.'
            : 'Each step reads a small batch: cheap and a little noisy.'

  return (
    <Playground
      title="The same budget, different batch sizes"
      description="Every run may read 6,000 examples (20 passes over the 300 days). Pick a batch size, press Play, and see how far each one gets."
      onReset={() => {
        restart()
        setSize(1)
        setRate(0.01)
        setSeed(1)
        setRanFullBatch(false)
        setBlewUpSingle(false)
      }}
      legend={[
        { label: 'Loss for each (w, b): darker is worse', color: 'var(--viz-error)', shape: 'area' },
        { label: `Path with batch size ${sizeLabel(size)}`, color: 'var(--viz-gradient)', shape: 'line' },
        { label: 'Path using all 300 days (for comparison)', color: 'var(--viz-axis)', shape: 'dashed' },
        { label: 'Best possible line', color: 'var(--viz-model)', shape: 'cross' },
        { label: 'Your model now', color: 'var(--primary)', shape: 'circle' },
      ]}
      readout={
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Stat label="Steps taken" value={formatCount(stepsDone)} />
            <Stat label="Examples read" value={formatCount(current.examplesSeen)} />
            <Stat label="Epochs" value={epochs.toFixed(epochs < 10 ? 1 : 0)} />
            <Stat label="Loss (MSE)" value={Number.isFinite(current.loss) ? formatCount(current.loss) : '∞'} />
          </div>
          <Readout>
            <p>
            Batch size {sizeLabel(size)}: after <Value>{formatCount(stepsDone)}</Value> steps the model is at w ={' '}
            <Value>{current.w.toFixed(2)}</Value>, b = <Value>{current.b.toFixed(1)}</Value>, with loss{' '}
            <Value>{formatCount(current.loss)}</Value> (the best possible is {formatCount(MIN_LOSS)}). {status}
            {reachedClose && firstClose && current.loss >= CLOSE
              ? ` It passed within 5% of the best after ${formatCount(firstClose.examplesSeen)} examples, but did not stay there.`
              : ''}
            </p>
          </Readout>
        </div>
      }
      controls={
        <>
          <BatchSizePicker
            sizes={SIZES}
            value={size}
            onChange={(next) => {
              setSize(next)
              restart()
            }}
            label="Batch size"
            description="Days read for each step. 300 means every day, every step."
            format={sizeLabel}
          />
          <ParamSlider
            label="Learning rate"
            value={rate}
            min={0.002}
            max={0.03}
            step={0.001}
            format={(v) => v.toFixed(3)}
            valueText={(v) => `${v.toFixed(3)}${v > 0.022 ? ', too big for single days' : ''}`}
            description="Step size, the same for every batch size."
            onChange={(next) => {
              setRate(next)
              restart()
            }}
          />
          <StepControls
            className="sm:col-span-2"
            playing={playing}
            onPlayingChange={setPlaying}
            onStep={() => advance(size)}
            onReset={restart}
            step={stepsDone}
            finished={finished}
            speed={speed}
            onSpeedChange={setSpeed}
          />
          <div className="sm:col-span-2">
            <Button
              variant="outline"
              onClick={() => {
                setSeed((s) => s + 1)
                restart()
              }}
            >
              <ShuffleIcon data-icon="inline-start" aria-hidden />
              New random batches
            </Button>
          </div>
        </>
      }
      footer={
        <>
          <TryThis done={budget >= BUDGET && !flewOff && lastEpochLoss < SETTLED}>
            Find a batch size whose last epoch of the budget averages within 10% of the best loss.
          </TryThis>
          <TryThis done={ranFullBatch}>
            Run the full batch (300) to the end of the budget. How close does it get?
          </TryThis>
          <TryThis done={blewUpSingle}>
            With a batch size of 1, raise the learning rate until training blows up.
          </TryThis>
        </>
      }
    >
      <div className="grid gap-4 md:grid-cols-2">
        <Plot
          label={`Loss map over knobs w and b, with the path of training. Now at w ${current.w.toFixed(2)}, b ${current.b.toFixed(1)}.`}
          xDomain={W_DOMAIN}
          yDomain={B_DOMAIN}
          xLabel="knob w (cones per degree)"
          yLabel="knob b (cones at 20 °C)"
          xTicks={5}
          aspectRatio={1.1}
          maxHeight={360}
        >
          {({ x, y, clipPath }) => (
            <>
              <Heatmap2D
                fn={lossAt}
                fill={surfaceFill([MIN_LOSS, 24000])}
                contours={LEVELS}
                contourColor="var(--viz-error)"
                resolution={40}
              />
              <g clipPath={clipPath} fill="none" strokeLinejoin="round" strokeLinecap="round">
                <path d={pathD(fullShown, x, y)} stroke="var(--viz-axis)" strokeWidth={2} strokeDasharray="5 4" />
                <path d={pathD(shown, x, y)} stroke="var(--viz-gradient)" strokeWidth={size === 1 ? 1 : 1.75} />
              </g>
              <path
                d={`M${x(BEST.w) - 6},${y(BEST.b) - 6}l12,12m0,-12l-12,12`}
                stroke="var(--viz-model)"
                strokeWidth={2.5}
              />
              <circle
                cx={x(Math.max(W_DOMAIN[0], Math.min(W_DOMAIN[1], current.w)))}
                cy={y(Math.max(B_DOMAIN[0], Math.min(B_DOMAIN[1], current.b)))}
                r={7}
                fill="var(--primary)"
                stroke="var(--background)"
                strokeWidth={2}
              />
            </>
          )}
        </Plot>
        <Plot
          label={`Loss against examples read. Batch size ${sizeLabel(size)} is at loss ${formatCount(current.loss)} after ${formatCount(current.examplesSeen)} examples.`}
          xDomain={[0, BUDGET]}
          yDomain={[0, LOSS_CAP]}
          xLabel="examples read"
          yLabel="loss (MSE), cut off at 1,200"
          xTicks={4}
          xTickFormat={(v) => (v >= 1000 ? `${v / 1000}k` : String(v))}
          aspectRatio={1.1}
          maxHeight={360}
        >
          {({ x, y, clipPath, margin, innerWidth }) => (
            <>
              <line
                x1={margin.left}
                x2={margin.left + innerWidth}
                y1={y(MIN_LOSS)}
                y2={y(MIN_LOSS)}
                stroke="var(--viz-model)"
                strokeDasharray="4 4"
              />
              <g clipPath={clipPath} fill="none" strokeLinejoin="round">
                <path d={lossD(fullShown, x, y)} stroke="var(--viz-axis)" strokeWidth={2} strokeDasharray="5 4" />
                <path d={lossD(shown, x, y)} stroke="var(--viz-gradient)" strokeWidth={size === 1 ? 1 : 2} />
              </g>
            </>
          )}
        </Plot>
      </div>
    </Playground>
  )
}
