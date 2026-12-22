import { useState } from 'react'

import { fmt, KEYS, QUERY, WORDS } from './qkv-example'
import WeightBar from './weight-bar'

import { Playground, Readout, TryThis } from '@/components/lesson'
import { ParamSlider } from '@/components/viz'
import { dot, softmax } from '@/lib/ml/attention'

const SCORES = KEYS.map((key) => dot(QUERY, key))
/** The divisor real attention uses here: √2 for keys of length 2. */
const DEFAULT = Math.SQRT2

/** Same scores, different divisor: sharper or flatter softmax. */
export default function TemperatureExplorer() {
  const [temperature, setTemperature] = useState(DEFAULT)
  const weights = softmax(SCORES, temperature)
  const top = Math.max(...weights)

  const describe =
    top > 0.95
      ? 'Almost all attention goes to one word. The others are nearly ignored.'
      : top < 0.45
        ? 'The shares are nearly even. The word gets a blurry mix of everything.'
        : 'One word leads, and the others still count.'

  return (
    <Playground
      title="Sharp or flat?"
      description={`The scores stay at ${SCORES.map((s) => fmt(s)).join(', ')}. You change only the number that divides them.`}
      legend={[{ label: 'attention weight', color: 'var(--viz-highlight)', shape: 'area' }]}
      onReset={() => setTemperature(DEFAULT)}
      readout={
        <Readout>
          Divide by {fmt(temperature)}: {describe}
        </Readout>
      }
      controls={
        <ParamSlider
          label="Divide scores by (temperature)"
          min={0.1}
          max={10}
          step={0.1}
          value={temperature}
          onChange={setTemperature}
          format={(v) => fmt(v)}
          description="Reset returns to √2 ≈ 1.41, the value used in the walkthrough above."
        />
      }
      footer={
        <>
          <TryThis done={top > 0.95}>Give one word more than 95% of the attention.</TryThis>
          <TryThis done={top < 0.4}>Flatten the shares until the leader has less than 40%.</TryThis>
        </>
      }
    >
      <div className="flex flex-col gap-1.5">
        {WORDS.map((word, i) => (
          <WeightBar key={word} label={word} share={weights[i]} />
        ))}
      </div>
    </Playground>
  )
}
