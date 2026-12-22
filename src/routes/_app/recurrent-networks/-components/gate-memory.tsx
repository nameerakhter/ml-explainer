import { useState } from 'react'

import { Playground, Readout, TryThis, Value } from '@/components/lesson'
import { ParamSlider, Plot } from '@/components/viz'
import { FILLER_WORDS, runGatedMemory } from '@/lib/ml/recurrent'

const START = { keep: 0.9, write: 0.2, count: 12 }

/** One memory number protected (or not) by a keep gate and a write gate. */
export default function GateMemory() {
  const [keep, setKeep] = useState(START.keep)
  const [write, setWrite] = useState(START.write)
  const [count, setCount] = useState(START.count)

  const trace = runGatedMemory(keep, write, count)
  const memory = trace[trace.length - 1]
  const verb = memory >= 0.1 ? 'are' : memory <= -0.1 ? 'is' : null
  const sentence = `The keys ${FILLER_WORDS.slice(0, count).join(' ')} …`

  return (
    <Playground
      title="Guard the memory with gates"
      description="The network wrote “plural” (+1) when it read “keys”. Set the gates for the words that follow."
      legend={[
        { label: 'Memory value', color: 'var(--viz-model)', shape: 'line' },
        { label: 'Limit for answering “are” (+0.1) or “is” (−0.1)', color: 'var(--viz-axis)', shape: 'dashed' },
      ]}
      onReset={() => {
        setKeep(START.keep)
        setWrite(START.write)
        setCount(START.count)
      }}
      readout={
        <Readout>
          <p>“{sentence}”</p>
          <p>
            Memory: <Value>{memory.toFixed(2)}</Value>.{' '}
            {verb === 'are'
              ? 'The network still knows the subject is plural and says “are”. Correct.'
              : verb === 'is'
                ? 'Singular nouns overwrote the memory. The network says “is”. Wrong.'
                : 'The memory is too faint. The network can only guess.'}
          </p>
        </Readout>
      }
      controls={
        <>
          <ParamSlider
            label="Keep gate"
            value={keep}
            onChange={setKeep}
            min={0}
            max={1}
            step={0.01}
            description="Share of the old memory that survives each word."
            valueText={(v) => `keeps ${Math.round(v * 100)} percent`}
          />
          <ParamSlider
            label="Write gate"
            value={write}
            onChange={setWrite}
            min={0}
            max={1}
            step={0.01}
            description="How much each new word may write into memory."
            valueText={(v) => `lets in ${Math.round(v * 100)} percent`}
          />
          <ParamSlider
            label="Filler words"
            value={count}
            onChange={setCount}
            min={1}
            max={FILLER_WORDS.length}
            step={1}
            description="Words between “keys” and the verb."
            valueText={(v) => `${v} words`}
          />
        </>
      }
      footer={
        <>
          <TryThis done={count === 20 && memory > 0.8}>
            With all 20 filler words, keep the memory above 0.8.
          </TryThis>
          <TryThis done={verb === 'is'}>Make the network answer “is” by mistake.</TryThis>
        </>
      }
    >
      <Plot
        label="Memory value after each word"
        xDomain={[0, FILLER_WORDS.length]}
        yDomain={[-4.2, 1.2]}
        xLabel="filler words read"
        yLabel="memory"
      >
        {({ x, y }) => (
          <>
            {[0.1, -0.1].map((limit) => (
              <line
                key={limit}
                x1={x(0)}
                x2={x(FILLER_WORDS.length)}
                y1={y(limit)}
                y2={y(limit)}
                stroke="var(--viz-axis)"
                strokeDasharray="4 4"
              />
            ))}
            <polyline
              fill="none"
              stroke="var(--viz-model)"
              strokeWidth={2.5}
              points={trace.map((v, i) => `${x(i)},${y(v)}`).join(' ')}
            />
            <circle cx={x(count)} cy={y(memory)} r={4} fill="var(--viz-model)" />
          </>
        )}
      </Plot>
    </Playground>
  )
}
