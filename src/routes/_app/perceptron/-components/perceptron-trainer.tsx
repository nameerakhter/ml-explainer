import { useState } from 'react'

import { Legend, LossChart, ParamSlider, Readout, StepControls, SWATCH, TryThis, useRafRunner } from './kit'
import PerceptronPlot from './perceptron-plot'

import { InteractivePanel } from '@/components/ml-explainer'
import type { LabeledPoint } from '@/lib/ml/datasets/types'
import { perceptronOutput, perceptronUpdate, type PerceptronParams } from '@/lib/ml/perceptron'

type PerceptronTrainerProps = {
  data: LabeledPoint[]
  start: PerceptronParams
}

type LastUpdate = {
  index: number
  label: 0 | 1
  before: PerceptronParams
  after: PerceptronParams
}

type TrainerState = {
  params: PerceptronParams
  learningRate: number
  /** Next point to look at. */
  cursor: number
  mistakesThisPass: number
  /** Mistakes in each finished pass over the data. */
  history: number[]
  last: LastUpdate | null
  converged: boolean
  /** Largest learning rate used for a fix since the last reset. */
  largestLearningRate: number
  delayMs: number
  lastTime: number
}

const fmt = (v: number) => (v < 0 ? `−${Math.abs(v).toFixed(2)}` : `+${v.toFixed(2)}`)

function initialState(start: PerceptronParams, learningRate: number, delayMs: number): TrainerState {
  return {
    params: start,
    learningRate,
    cursor: 0,
    mistakesThisPass: 0,
    history: [],
    last: null,
    converged: false,
    largestLearningRate: 0,
    delayMs,
    lastTime: 0,
  }
}

/** Walk forward through the data until one point is fixed, or a full clean pass ends training. */
function advance(state: TrainerState, data: LabeledPoint[]) {
  if (state.converged) return
  for (let checked = 0; checked <= data.length; checked++) {
    const index = state.cursor
    const point = data[index]
    state.cursor = (state.cursor + 1) % data.length
    const before = state.params
    const after = perceptronUpdate(before, point, state.learningRate)
    const passEnded = state.cursor === 0
    if (after !== before) {
      state.params = after
      state.mistakesThisPass++
      state.largestLearningRate = Math.max(state.largestLearningRate, state.learningRate)
      state.last = { index, label: point.label, before, after }
    }
    if (passEnded) {
      state.history = [...state.history, state.mistakesThisPass]
      if (state.mistakesThisPass === 0) {
        state.converged = true
        state.last = null
      }
      state.mistakesThisPass = 0
    }
    if (after !== before || state.converged) return
  }
}

/** Figure 3: the perceptron learning rule, one fix at a time. */
export default function PerceptronTrainer({ data, start }: PerceptronTrainerProps) {
  const [state] = useState(() => initialState(start, 0.5, 500))
  const runner = useRafRunner(() => {
    const now = performance.now()
    if (now - state.lastTime < state.delayMs) return 'idle'
    state.lastTime = now
    advance(state, data)
    return !state.converged
  })

  const reset = () => {
    Object.assign(state, initialState(start, state.learningRate, state.delayMs))
    runner.pause()
    runner.notify()
  }

  const step = () => {
    advance(state, data)
    runner.notify()
  }

  const { params, last } = state
  const mistakesNow = data.filter((p) => perceptronOutput(params, p.x, p.y) !== p.label).length
  const passes = state.history.length

  return (
    <InteractivePanel
      title="Figure 3 · The perceptron learns by fixing mistakes"
      description="Press Play, or Step through one fix at a time. Each fix nudges the knobs toward the mango it got wrong."
    >
      <div className="grid gap-5">
        <Legend
          items={[
            { label: 'not ripe', swatch: SWATCH.class0 },
            { label: 'ripe', swatch: SWATCH.class1 },
            { label: 'mango being fixed', swatch: <circle cx="8" cy="8" r="6" fill="none" stroke="var(--ml-margin)" strokeWidth={3} /> },
          ]}
        />
        <div className="grid items-start gap-5 md:grid-cols-[1fr_1fr]">
          <PerceptronPlot
            data={data}
            params={params}
            xDomain={[0, 1]}
            yDomain={[0, 1]}
            xLabel="softness (x₁)"
            yLabel="sweetness (x₂)"
            ariaLabel={`Perceptron training. ${mistakesNow} mangoes on the wrong side.`}
            showArrow
            highlight={last?.index ?? null}
          />
          <div className="grid gap-4">
            <LossChart
              ariaLabel="Mistakes in each pass over the data"
              series={[{ id: 'mistakes', label: 'mistakes', color: 'var(--ml-loss)', values: state.history }]}
              yLabel="mistakes per pass"
              xLabel="pass through all mangoes"
              maxSteps={8}
              yMax={data.length}
            />
            <div className="bg-muted/40 grid grid-cols-3 gap-2 rounded-lg p-3 text-center font-mono text-sm tabular-nums">
              <div>
                <p className="text-muted-foreground font-sans text-xs">w₁</p>
                {fmt(params.w1)}
              </div>
              <div>
                <p className="text-muted-foreground font-sans text-xs">w₂</p>
                {fmt(params.w2)}
              </div>
              <div>
                <p className="text-muted-foreground font-sans text-xs">b</p>
                {fmt(params.b)}
              </div>
            </div>
          </div>
        </div>
        <Readout>
          {state.converged ? (
            <>
              Pass {passes} had zero mistakes, so the rule stops. The perceptron found a line that sorts all {data.length} mangoes.
            </>
          ) : last ? (
            <>
              Mango #{last.index + 1} is <strong>{last.label === 1 ? 'ripe' : 'not ripe'}</strong>, but the neuron said the opposite.
              The rule {last.label === 1 ? 'adds' : 'subtracts'} η × its features: w₁ {fmt(last.before.w1)} → {fmt(last.after.w1)}, w₂{' '}
              {fmt(last.before.w2)} → {fmt(last.after.w2)}, b {fmt(last.before.b)} → {fmt(last.after.b)}. {mistakesNow} on the wrong side
              now.
            </>
          ) : (
            <>The neuron starts with poor knobs: {mistakesNow} mangoes are on the wrong side. Press “Fix next mistake” to fix the first one.</>
          )}
        </Readout>
        <StepControls
          playing={runner.isPlaying()}
          onToggle={runner.toggle}
          onStep={step}
          onReset={reset}
          stepLabel="Fix next mistake"
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <ParamSlider
            label="Learning rate η (size of each nudge)"
            value={state.learningRate}
            min={0.05}
            max={1}
            step={0.05}
            onChange={(value) => {
              state.learningRate = value
              runner.notify()
            }}
          />
          <ParamSlider
            label="Speed (fixes per second)"
            value={1000 / state.delayMs}
            min={1}
            max={12}
            step={1}
            format={(v) => v.toFixed(0)}
            onChange={(value) => {
              state.delayMs = 1000 / value
              runner.notify()
            }}
          />
        </div>
        <TryThis
          goals={[
            { id: 'converge', label: 'Let the rule run until a pass has zero mistakes.', done: state.converged },
            {
              id: 'slow',
              label: 'Reset, set the learning rate to 0.10 or less, and train again. Does it still get there?',
              done: state.converged && state.largestLearningRate <= 0.1,
            },
          ]}
        />
      </div>
    </InteractivePanel>
  )
}
