import { ParamSlider } from '@/components/viz'
import type { PerceptronParams } from '@/lib/ml/perceptron'

type KnobSlidersProps = {
  params: PerceptronParams
  onChange: (params: PerceptronParams) => void
  names: [string, string]
}

const signed = (v: number) => (v >= 0 ? `+${v.toFixed(2)}` : `−${Math.abs(v).toFixed(2)}`)

const weightWords = (v: number) =>
  `${signed(v)}, ${Math.abs(v) < 0.05 ? 'ignored' : v > 0 ? 'evidence for yes' : 'evidence against'}`

const biasWords = (v: number) =>
  `${signed(v)}, ${Math.abs(v) < 0.05 ? 'neutral' : v > 0 ? 'says yes easily' : 'needs more evidence to say yes'}`

/** Sliders for w₁, w₂ and b. Render them inside a `Playground` `controls` grid. */
export default function KnobSliders({ params, onChange, names }: KnobSlidersProps) {
  return (
    <>
      <ParamSlider
        label={`w₁ (${names[0]} weight)`}
        description={`How much ${names[0]} counts, and in which direction.`}
        value={params.w1}
        min={-3}
        max={3}
        step={0.05}
        format={signed}
        valueText={weightWords}
        onChange={(w1) => onChange({ ...params, w1 })}
      />
      <ParamSlider
        label={`w₂ (${names[1]} weight)`}
        description={`How much ${names[1]} counts, and in which direction.`}
        value={params.w2}
        min={-3}
        max={3}
        step={0.05}
        format={signed}
        valueText={weightWords}
        onChange={(w2) => onChange({ ...params, w2 })}
      />
      <ParamSlider
        label="b (bias)"
        description="The neuron's starting mood. Negative means it needs more evidence to say yes."
        value={params.b}
        min={-3}
        max={3}
        step={0.05}
        format={signed}
        valueText={biasWords}
        onChange={(b) => onChange({ ...params, b })}
      />
    </>
  )
}
