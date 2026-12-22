import { useState } from 'react'

import { fmt, KEYS, QUERY, VALUES, WORDS } from './qkv-example'
import WeightBar from './weight-bar'

import { Playground, Readout, TryThis } from '@/components/lesson'
import { attention } from '@/lib/ml/attention'

const LIMIT = 5

function NumberBox({
  label,
  value,
  onChange,
}: {
  label: string
  value: number
  onChange: (value: number) => void
}) {
  // The draft keeps half-typed text such as "-" while the model keeps the last valid number.
  const [draft, setDraft] = useState(String(value))
  return (
    <input
      type="number"
      inputMode="decimal"
      step={0.5}
      min={-LIMIT}
      max={LIMIT}
      aria-label={label}
      value={draft}
      onChange={(event) => {
        setDraft(event.target.value)
        const next = event.target.valueAsNumber
        if (Number.isFinite(next)) onChange(Math.max(-LIMIT, Math.min(LIMIT, next)))
      }}
      onBlur={() => setDraft(String(value))}
      className="border-input bg-background tabular focus-visible:ring-ring/50 h-8 w-16 rounded-md border px-2 text-sm outline-none focus-visible:ring-3"
    />
  )
}

function Vector({
  name,
  vector,
  onChange,
}: {
  name: string
  vector: number[]
  onChange: (next: number[]) => void
}) {
  return (
    <span className="flex items-center gap-1.5">
      <span className="text-muted-foreground w-12 text-sm">{name}</span>
      {vector.map((v, d) => (
        <NumberBox
          key={d}
          label={`${name}, number ${d + 1}`}
          value={v}
          onChange={(next) => onChange(vector.map((old, i) => (i === d ? next : old)))}
        />
      ))}
    </span>
  )
}

const START = { query: QUERY, keys: KEYS, values: VALUES }

/** Query · keys → softmax → weighted sum of values, with editable numbers. */
export default function QkvWalkthrough() {
  const [state, setState] = useState(START)
  // Changing the key remounts the inputs so Reset also clears their drafts.
  const [resets, setResets] = useState(0)
  const { query, keys, values } = state
  const result = attention(query, keys, values)
  const top = result.weights.indexOf(Math.max(...result.weights))
  const even = result.weights.every((w) => Math.abs(w - 1 / 3) <= 0.05)

  return (
    <Playground
      key={resets}
      title="The word “it” looks at three words"
      description="Change any number. Every step below updates at once."
      legend={[{ label: 'attention weight (share of 100%)', color: 'var(--viz-highlight)', shape: 'area' }]}
      onReset={() => {
        setState(START)
        setResets((n) => n + 1)
      }}
      readout={
        <Readout>
          “it” gives the most attention to “{WORDS[top]}” ({(result.weights[top] * 100).toFixed(1)}%). The
          new vector for “it” is [{fmt(result.output[0])}, {fmt(result.output[1])}].
        </Readout>
      }
      footer={
        <>
          <TryThis done={top === 1 && result.weights[1] > 0.5}>
            Edit the query so that “street” gets more than 50%.
          </TryThis>
          <TryThis done={even}>
            Make all three weights nearly equal (each within 5 points of 33%).
          </TryThis>
          <p className="text-muted-foreground text-xs/relaxed">
            Imagine the first number of a key means “living thing” and the second means “place”. These
            meanings are made up. A real model learns its own, and they are rarely this readable.
            Numbers are limited to −{LIMIT}…{LIMIT}.
          </p>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="bg-paper flex flex-wrap items-center gap-x-6 gap-y-2 rounded-lg border p-3">
          <span className="font-semibold">“it”</span>
          <Vector name="query" vector={query} onChange={(next) => setState((s) => ({ ...s, query: next }))} />
        </div>
        {WORDS.map((word, i) => (
          <div key={word} className="flex flex-col gap-2 rounded-lg border p-3">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <span className="w-14 font-semibold">{word}</span>
              <Vector
                name="key"
                vector={keys[i]}
                onChange={(next) =>
                  setState((s) => ({ ...s, keys: s.keys.map((k, j) => (j === i ? next : k)) }))
                }
              />
              <Vector
                name="value"
                vector={values[i]}
                onChange={(next) =>
                  setState((s) => ({ ...s, values: s.values.map((v, j) => (j === i ? next : v)) }))
                }
              />
            </div>
            <p className="tabular text-muted-foreground text-sm/relaxed">
              1. score = {fmt(query[0])}×{fmt(keys[i][0])} + {fmt(query[1])}×{fmt(keys[i][1])} ={' '}
              {fmt(result.scores[i])}
              <br />
              2. scaled = {fmt(result.scores[i])} ÷ √2 = {fmt(result.scaledScores[i])}
            </p>
            <WeightBar label="3. weight" share={result.weights[i]} />
          </div>
        ))}
        <p className="tabular bg-paper rounded-lg border p-3 text-sm/relaxed">
          4. new “it” ={' '}
          {WORDS.map((word, i) => (
            <span key={word}>
              {i > 0 ? ' + ' : ''}
              {fmt(result.weights[i], 3)}×[{fmt(values[i][0])}, {fmt(values[i][1])}]
            </span>
          ))}{' '}
          = <strong>[{fmt(result.output[0])}, {fmt(result.output[1])}]</strong>
        </p>
      </div>
    </Playground>
  )
}
