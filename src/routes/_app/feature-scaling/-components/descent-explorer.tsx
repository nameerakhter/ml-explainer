import * as d3 from 'd3'
import { useMemo, useState } from 'react'

import { Playground, Readout, TryThis, Value } from '@/components/lesson'
import { ParamSlider, Plot, StepControls, useStepLoop } from '@/components/viz'
import {
  BOWLS,
  conditionNumber,
  contourPoints,
  descend,
  lossAt,
  type Space,
  type Vec,
} from '@/lib/ml/feature-scaling'

const STEPS = 100
const WINDOW: [number, number] = [-70, 150]
const DEFAULT_SHARE = 0.9
const LEVELS = [0.01, 0.05, 0.2, 0.5, 1]

const TITLE: Record<Space, string> = { raw: 'Raw features', scaled: 'Standardized features' }
const AXES: Record<Space, { x: string; y: string }> = {
  raw: { x: 'w₁ (cups per °C)', y: 'w₂ (cups per 1,000 visitors)' },
  scaled: { x: 'w₁ (cups per std of temperature)', y: 'w₂ (cups per std of visitors)' },
}
const COLOR: Record<Space, string> = { raw: 'var(--viz-error)', scaled: 'var(--viz-model)' }

const clamp = (value: number) => Math.max(WINDOW[0] - 20, Math.min(WINDOW[1] + 20, value))
const percentLeft = (remaining: number) => (remaining > 100 ? 'blown up' : `${(remaining * 100).toFixed(remaining < 0.1 ? 1 : 0)}%`)

function stepsToFinish(remaining: number[]) {
  const index = remaining.findIndex((r) => r < 0.05)
  return index === -1 ? null : index
}

export default function DescentExplorer() {
  const [share, setShare] = useState(DEFAULT_SHARE)
  const [step, setStep] = useState(0)
  const [speed, setSpeed] = useState(1)
  const [seen, setSeen] = useState({ played: false, fast: false, blown: false })

  const runs = useMemo(() => ({ raw: descend('raw', share, STEPS), scaled: descend('scaled', share, STEPS) }), [share])
  const startExcess = lossAt('raw', [0, 0]) - BOWLS.raw.minLoss
  const finished = step >= STEPS

  function advance(by: number) {
    const next = Math.min(STEPS, step + by)
    setStep(next)
    setSeen((s) => ({ ...s, played: s.played || next >= 30 }))
    return next < STEPS
  }

  const { playing, setPlaying } = useStepLoop({ onTick: () => advance(2), speed, intervalMs: 120 })

  function changeShare(value: number) {
    setPlaying(false)
    setShare(value)
    setStep(0)
    setSeen((s) => ({ ...s, fast: s.fast || (value >= 0.95 && value < 1), blown: s.blown || value > 1.02 }))
  }

  function reset() {
    setPlaying(false)
    setStep(0)
    setShare(DEFAULT_SHARE)
    setSeen({ played: false, fast: false, blown: false })
  }

  const rawLeft = runs.raw.remaining[step]
  const scaledLeft = runs.scaled.remaining[step]
  const rawDone = stepsToFinish(runs.raw.remaining)
  const scaledDone = stepsToFinish(runs.scaled.remaining)
  const diverged = share >= 1

  return (
    <Playground
      title="Roll downhill, before and after"
      description="The same data and the same model, seen with raw and with standardized features. Both start at (0, 0). The × marks the best weights."
      onReset={reset}
      legend={[
        { label: 'Equal-loss rings', color: 'var(--viz-grid)', shape: 'line' },
        { label: 'Gradient-descent path, raw features', color: COLOR.raw, shape: 'line' },
        { label: 'Gradient-descent path, standardized', color: COLOR.scaled, shape: 'line' },
        { label: 'Best weights (×)', color: 'var(--foreground)', shape: 'cross' },
      ]}
      readout={
        <Readout>
          <p>
            {step === 0 ? (
              <>
                The raw bowl is <Value>{conditionNumber('raw').toFixed(0)}×</Value> steeper one way than the
                other. The standardized bowl is only <Value>{conditionNumber('scaled').toFixed(1)}×</Value>. Press Play to
                roll a ball down each one with the same step-size setting.
              </>
            ) : diverged ? (
              <>
                The step size is at or past the limit for both bowls: each step overshoots, so the loss bounces
                or grows instead of shrinking.
              </>
            ) : (
              <>
                After <Value>{step}</Value> steps, raw features still have <Value>{percentLeft(rawLeft)}</Value> of the
                starting extra loss. Standardized features have <Value>{percentLeft(scaledLeft)}</Value>.
              </>
            )}{' '}
            {!diverged && scaledDone !== null
              ? `Standardized features get within 5% of the best loss in ${scaledDone} steps; raw features ${rawDone === null ? `need more than ${STEPS}` : `need ${rawDone}`}.`
              : ''}
          </p>
        </Readout>
      }
      controls={
        <>
          <StepControls
            className="sm:col-span-2"
            playing={playing}
            onPlayingChange={(next) => {
              if (next && finished) setStep(0)
              setPlaying(next)
            }}
            onStep={() => advance(1)}
            onReset={() => {
              setPlaying(false)
              setStep(0)
            }}
            step={step}
            finished={finished}
            speed={speed}
            onSpeedChange={setSpeed}
          />
          <ParamSlider
            className="sm:col-span-2"
            label="Step size"
            description="Just under 1.0 is the biggest step that still settles on each bowl. At 1.0 and above, neither bowl settles."
            min={0.05}
            max={1.2}
            step={0.05}
            value={share}
            onChange={changeShare}
            valueText={(v) => `${v.toFixed(2)} of the largest safe step${v >= 1 ? ', too big' : ''}`}
          />
        </>
      }
      footer={
        <>
          <TryThis done={seen.played}>Press Play and wait for 30 steps. Which path reaches the × first?</TryThis>
          <TryThis done={seen.fast}>Push the step size to 0.95. Does the raw path get fast?</TryThis>
          <TryThis done={seen.blown}>Push the step size above 1.0. What happens to both paths?</TryThis>
        </>
      }
    >
      <div className="flex flex-col gap-6">
        <div className="grid gap-6 sm:grid-cols-2">
          {(['raw', 'scaled'] as const).map((space) => {
            const run = runs[space]
            return (
              <div key={space} className="flex min-w-0 flex-col gap-1">
                <p className="text-sm font-semibold">
                  {TITLE[space]} <span className="font-normal text-muted-foreground">· {conditionNumber(space).toFixed(1)}× steeper one way</span>
                </p>
                <Plot
                  label={`${TITLE[space]}: loss contours and the gradient-descent path after ${step} steps`}
                  xDomain={WINDOW}
                  yDomain={WINDOW}
                  xLabel={AXES[space].x}
                  yLabel={AXES[space].y}
                  xTicks={4}
                  yTicks={4}
                  aspectRatio={1}
                  minHeight={240}
                  maxHeight={320}
                  margin={{ left: 56 }}
                >
                  {({ x, y, clipPath }) => {
                    const line = d3
                      .line<Vec>()
                      .x((p) => x(p[0]))
                      .y((p) => y(p[1]))
                    const best = BOWLS[space].best
                    const walked = run.path.slice(0, step + 1).map((p) => [clamp(p[0]), clamp(p[1])] as Vec)
                    const tip = walked[walked.length - 1]
                    return (
                      <g clipPath={clipPath}>
                        {LEVELS.map((level) => (
                          <path
                            key={level}
                            d={line(contourPoints(space, level * startExcess)) ?? ''}
                            fill="none"
                            stroke="var(--viz-axis)"
                            strokeWidth={1}
                            opacity={0.55}
                          />
                        ))}
                        <path
                          d={`M${x(best[0]) - 6} ${y(best[1]) - 6} L${x(best[0]) + 6} ${y(best[1]) + 6} M${x(best[0]) + 6} ${y(best[1]) - 6} L${x(best[0]) - 6} ${y(best[1]) + 6}`}
                          stroke="var(--foreground)"
                          strokeWidth={2.5}
                        />
                        {walked.length > 1 ? <path d={line(walked) ?? ''} fill="none" stroke={COLOR[space]} strokeWidth={2} /> : null}
                        {walked.map((p, i) => (i % 5 === 0 && i > 0 ? <circle key={i} cx={x(p[0])} cy={y(p[1])} r={2.5} fill={COLOR[space]} /> : null))}
                        <circle cx={x(0)} cy={y(0)} r={5} fill="var(--background)" stroke="var(--foreground)" strokeWidth={2} />
                        <circle cx={x(tip[0])} cy={y(tip[1])} r={5.5} fill={COLOR[space]} stroke="var(--background)" strokeWidth={2} />
                      </g>
                    )
                  }}
                </Plot>
              </div>
            )
          })}
        </div>

        <div className="flex min-w-0 flex-col gap-1">
          <p className="text-sm font-medium">How much extra loss is left (1 = the start, 0 = the best weights). Dashed line: raw features.</p>
          <Plot
            label="Share of the starting extra loss that is left after each step, for raw and standardized features"
            xDomain={[0, STEPS]}
            yDomain={[0, 1.2]}
            xLabel="Step"
            yLabel="Loss left"
            xTicks={5}
            yTicks={4}
            aspectRatio={2.6}
            minHeight={180}
          >
            {({ x, y, clipPath }) => (
              <g clipPath={clipPath}>
                {(['raw', 'scaled'] as const).map((space) => {
                  const values = runs[space].remaining.slice(0, step + 1)
                  return (
                    <path
                      key={space}
                      d={
                        d3
                          .line<number>()
                          .x((_, i) => x(i))
                          .y((v) => y(Math.min(1.2, v)))(values) ?? ''
                      }
                      fill="none"
                      stroke={COLOR[space]}
                      strokeWidth={2.5}
                      strokeDasharray={space === 'raw' ? '6 5' : undefined}
                    />
                  )
                })}
              </g>
            )}
          </Plot>
        </div>
      </div>
    </Playground>
  )
}
