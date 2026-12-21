import { ParamSlider } from './kit'

import type { PerceptronParams } from '@/lib/ml/perceptron'

type KnobSlidersProps = {
  params: PerceptronParams
  onChange: (params: PerceptronParams) => void
  names: [string, string]
}

const signed = (v: number) => (v >= 0 ? `+${v.toFixed(2)}` : `−${Math.abs(v).toFixed(2)}`)

/** Sliders for w₁, w₂ and b. */
export default function KnobSliders({ params, onChange, names }: KnobSlidersProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <ParamSlider
        label={`w₁ (${names[0]} weight)`}
        value={params.w1}
        min={-3}
        max={3}
        step={0.05}
        format={signed}
        onChange={(w1) => onChange({ ...params, w1 })}
      />
      <ParamSlider
        label={`w₂ (${names[1]} weight)`}
        value={params.w2}
        min={-3}
        max={3}
        step={0.05}
        format={signed}
        onChange={(w2) => onChange({ ...params, w2 })}
      />
      <ParamSlider
        label="b (bias)"
        value={params.b}
        min={-3}
        max={3}
        step={0.05}
        format={signed}
        onChange={(b) => onChange({ ...params, b })}
      />
    </div>
  )
}
