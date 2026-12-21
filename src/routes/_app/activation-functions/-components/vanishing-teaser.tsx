import { useState } from 'react'

import { InteractivePanel } from '@/components/ml-explainer'
import { type ActivationName } from '@/lib/ml/activations'
import { chainGradients } from '@/lib/ml/gradient-flow'
import { Legend, ParamSlider, Readout, Segmented, TryThis } from '@/routes/_app/perceptron/-components/kit'

type ChainActivation = Extract<ActivationName, 'sigmoid' | 'tanh' | 'relu'>

const OPTIONS: { value: ChainActivation; label: string }[] = [
  { value: 'sigmoid', label: 'Sigmoid' },
  { value: 'tanh', label: 'Tanh' },
  { value: 'relu', label: 'ReLU' },
]

const WIDTH = 520
const HEIGHT = 220
const LEFT = 44
const BOTTOM = 30
const MIN_EXP = -10

/** Figure 3: how much of the learning signal reaches each layer of a deep chain. */
export default function VanishingTeaser() {
  const [activation, setActivation] = useState<ChainActivation>('sigmoid')
  const [depth, setDepth] = useState(4)
  const { relativeGradient } = chainGradients(activation, depth)
  const first = relativeGradient[0]

  const barWidth = (WIDTH - LEFT - 10) / depth
  const yOf = (v: number) => {
    const exp = Math.max(MIN_EXP, Math.log10(Math.max(v, 1e-12)))
    return 10 + ((0 - exp) / (0 - MIN_EXP)) * (HEIGHT - BOTTOM - 10)
  }

  const ratioText =
    first >= 0.999
      ? 'the same size as'
      : first < 1e-9
        ? 'less than a billionth of'
        : `about ${(1 / first).toLocaleString('en-US', { maximumSignificantDigits: 2 })} times smaller than`

  return (
    <InteractivePanel
      title="Figure 3 · How much learning signal reaches the first layer?"
      description="A chain of one-neuron layers, every weight 1. Bars show the gradient at each layer, compared with the last layer. The scale is logarithmic: each grid line is 10 times smaller."
    >
      <div className="grid gap-5">
        <Legend items={[{ label: 'gradient reaching this layer (last layer = 1)', swatch: <rect x="3" y="2" width="10" height="12" fill="var(--ml-accent)" /> }]} />
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={`Gradient per layer. The first layer receives ${first.toExponential(1)} of the last layer's gradient.`} className="h-auto w-full">
          {[0, -2, -4, -6, -8, -10].map((exp) => (
            <g key={exp}>
              <line x1={LEFT} x2={WIDTH - 10} y1={yOf(10 ** exp)} y2={yOf(10 ** exp)} stroke="var(--ml-grid)" strokeOpacity={0.6} />
              <text x={LEFT - 6} y={yOf(10 ** exp) + 3} textAnchor="end" className="fill-muted-foreground text-[12px]">
                {exp === 0 ? '1' : `1e${exp}`}
              </text>
            </g>
          ))}
          {relativeGradient.map((g, k) => (
            <rect
              key={k}
              x={LEFT + k * barWidth + barWidth * 0.15}
              y={yOf(g)}
              width={barWidth * 0.7}
              height={Math.max(1, HEIGHT - BOTTOM - yOf(g))}
              fill="var(--ml-accent)"
            />
          ))}
          <text x={LEFT} y={HEIGHT - 8} className="fill-muted-foreground text-[12px]">
            ← first layer (input side)
          </text>
          <text x={WIDTH - 10} y={HEIGHT - 8} textAnchor="end" className="fill-muted-foreground text-[12px]">
            last layer (output side) →
          </text>
        </svg>
        <Readout>
          With {depth} {OPTIONS.find((o) => o.value === activation)?.label} layers, the first layer gets a gradient{' '}
          <strong>{ratioText}</strong> the last layer’s ({first.toExponential(1)}).
          {first < 1e-4 ? ' Its weights will barely move, so the first layers learn very slowly.' : ''}
          {activation === 'relu' ? ' ReLU’s slope is exactly 1 for positive inputs, so the signal passes through unchanged.' : ''}
        </Readout>
        <div className="grid gap-4 sm:grid-cols-2">
          <Segmented label="Activation in every layer" value={activation} options={OPTIONS} onChange={setActivation} />
          <ParamSlider label="Number of layers" value={depth} min={2} max={20} step={1} format={(v) => v.toFixed(0)} onChange={setDepth} />
        </div>
        <TryThis
          goals={[
            {
              id: 'millionth',
              label: 'Make the first layer’s gradient smaller than one millionth (1e−6).',
              done: first < 1e-6,
            },
            {
              id: 'relu',
              label: 'Find a setting with 15 or more layers where the first layer still gets the full signal.',
              done: depth >= 15 && first > 0.5,
            },
          ]}
        />
      </div>
    </InteractivePanel>
  )
}
