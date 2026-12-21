import { useState } from 'react'

import { TryThis, useRafRunner } from './kit'
import PerceptronPlot from './perceptron-plot'

import { Playground, Readout, Stat } from '@/components/lesson'
import { LossChart, ParamSlider, StepControls } from '@/components/viz'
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

/** The perceptron learning rule, one fix at a time. */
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
    <Playground
      title="The perceptron learns by fixing mistakes"
      description="Press Play, or fix one mistake at a time. Each fix nudges the knobs toward the mango it got wrong."
      legend={[
        { label: 'not ripe', color: 'var(--viz-class-a)', shape: 'circle' },
        { label: 'ripe', color: 'var(--viz-class-b)', shape: 'triangle' },
        { label: 'mango being fixed', color: 'var(--viz-highlight)', shape: 'ring' },
      ]}
      readout={
        <Readout>
          <p>
            {state.converged ? (
              <>
                Pass {passes} had zero mistakes, so the rule stops. The perceptron found a line that sorts all {data.length}{' '}
                mangoes.
              </>
            ) : last ? (
              <>
                Mango #{last.index + 1} is <strong>{last.label === 1 ? 'ripe' : 'not ripe'}</strong>, but the neuron said the
                opposite. The rule {last.label === 1 ? 'adds' : 'subtracts'} η × its features: w₁ {fmt(last.before.w1)} →{' '}
                {fmt(last.after.w1)}, w₂ {fmt(last.before.w2)} → {fmt(last.after.w2)}, b {fmt(last.before.b)} →{' '}
                {fmt(last.after.b)}. {mistakesNow} on the wrong side now.
              </>
            ) : (
              <>
                The neuron starts with poor knobs: {mistakesNow} mangoes are on the wrong side. Press “Step” to fix the first
                one.
              </>
            )}
          </p>
        </Readout>
      }
      controls={
        <>
          <StepControls
            className="sm:col-span-2"
            playing={runner.isPlaying()}
            onPlayingChange={(next) => (next ? runner.play() : runner.pause())}
            onStep={step}
            onReset={reset}
            finished={state.converged}
          />
          <ParamSlider
            label="Learning rate η"
            description="The size of each nudge. A big η moves the line a lot per fix."
            value={state.learningRate}
            min={0.05}
            max={1}
            step={0.05}
            valueText={(v) => `${v.toFixed(2)}, ${v <= 0.2 ? 'small nudges' : v <= 0.6 ? 'medium nudges' : 'big nudges'}`}
            onChange={(value) => {
              state.learningRate = value
              runner.notify()
            }}
          />
          <ParamSlider
            label="Speed"
            description="How many fixes per second Play makes."
            value={1000 / state.delayMs}
            min={1}
            max={12}
            step={1}
            format={(v) => `${v.toFixed(0)}/s`}
            valueText={(v) => `${v.toFixed(0)} fixes per second`}
            onChange={(value) => {
              state.delayMs = 1000 / value
              runner.notify()
            }}
          />
        </>
      }
      footer={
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
      }
    >
      <div className="grid items-start gap-5 md:grid-cols-2">
        <PerceptronPlot
          data={data}
          params={params}
          xDomain={[0, 1]}
          yDomain={[0, 1]}
          xLabel="softness (x₁)"
          yLabel="sweetness (x₂)"
          label={`Perceptron training. ${mistakesNow} mangoes on the wrong side.`}
          showArrow
          highlight={last?.index ?? null}
        />
        <div className="grid gap-4">
          <LossChart
            label="Mistakes per pass over all mangoes"
            values={state.history}
            maxSteps={8}
            yDomain={[0, data.length]}
            format={(v) => v.toFixed(0)}
          />
          <div className="grid grid-cols-3 gap-2">
            <Stat label="w₁" value={fmt(params.w1)} />
            <Stat label="w₂" value={fmt(params.w2)} />
            <Stat label="b" value={fmt(params.b)} />
          </div>
        </div>
      </div>
    </Playground>
  )
}
