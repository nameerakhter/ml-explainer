import { useState } from 'react'

import { Playground, Readout, TryThis, Value } from '@/components/lesson'
import { ParamSlider, Plot } from '@/components/viz'
import { fadeRun } from '@/lib/ml/recurrent'

const START = { length: 5, weight: 0.9 }

const percent = (v: number) => (v >= 0.001 ? v.toFixed(3) : v.toExponential(1))

/** How strongly each word position still affects the final memory. */
export default function MemoryFade() {
  const [length, setLength] = useState(START.length)
  const [weight, setWeight] = useState(START.weight)
  const { influence, states } = fadeRun(weight, length)
  const first = influence[0]
  const last = influence[length - 1]
  const top = Math.max(...influence, 0.1)

  return (
    <Playground
      title="Watch the first word fade"
      description="Word 1 carries a signal. The words after it are filler. How much can word 1 still change the final memory?"
      legend={[
        { label: 'Word 1', color: 'var(--viz-error)', shape: 'square' },
        { label: 'Later words', color: 'var(--viz-data)', shape: 'square' },
      ]}
      onReset={() => {
        setLength(START.length)
        setWeight(START.weight)
      }}
      readout={
        <Readout>
          <p>
            After <Value>{length}</Value> words, a small change to word 1 moves the final memory by
            only <Value>{percent(first)}</Value> times that change. For the last word the number is{' '}
            <Value>{percent(last)}</Value>.
          </p>
          <p>
            {first < 0.01
              ? 'Word 1 is almost invisible now. Training gets almost no signal about it.'
              : first < 0.1
                ? 'Word 1 is getting faint.'
                : 'Word 1 still has a clear effect.'}{' '}
            The memory itself ends at <Value>{states[length - 1].toFixed(2)}</Value>.
          </p>
        </Readout>
      }
      controls={
        <>
          <ParamSlider
            label="Sentence length"
            value={length}
            onChange={setLength}
            min={2}
            max={30}
            step={1}
            description="Number of words the network reads."
            valueText={(v) => `${v} words`}
          />
          <ParamSlider
            label="Memory weight w"
            value={weight}
            onChange={setWeight}
            min={0.5}
            max={1.5}
            step={0.05}
            description="How strongly the old memory feeds into the new one."
            valueText={(v) => v.toFixed(2)}
          />
        </>
      }
      footer={
        <>
          <TryThis done={first < 0.001}>Make word 1’s influence smaller than 0.001.</TryThis>
          <TryThis done={length >= 20 && first > 0.01}>
            With 20 words or more, keep word 1 above 0.01. Tune w.
          </TryThis>
        </>
      }
    >
      <Plot
        label="Influence of each word on the final memory"
        xDomain={[0.4, length + 0.6]}
        yDomain={[0, top * 1.05]}
        xLabel="word position"
        yLabel="influence"
        xTickFormat={(v) => (Number.isInteger(v) ? String(v) : '')}
      >
        {({ x, y }) =>
          influence.map((value, i) => {
            const width = Math.max(1, (x(1) - x(0)) * 0.7)
            return (
              <rect
                key={i}
                x={x(i + 1) - width / 2}
                y={y(value)}
                width={width}
                height={Math.max(1, y(0) - y(value))}
                fill={i === 0 ? 'var(--viz-error)' : 'var(--viz-data)'}
              />
            )
          })
        }
      </Plot>
    </Playground>
  )
}
