import { useState } from 'react'

import { Playground, Readout } from '@/components/lesson'
import { ParamSlider, Plot } from '@/components/viz'
import { type ActivationName } from '@/lib/ml/activations'
import { chainGradients } from '@/lib/ml/gradient-flow'
import { Segmented, TryThis } from '@/routes/_app/perceptron/-components/kit'

type ChainActivation = Extract<ActivationName, 'sigmoid' | 'tanh' | 'relu'>

const OPTIONS: { value: ChainActivation; label: string }[] = [
  { value: 'sigmoid', label: 'Sigmoid' },
  { value: 'tanh', label: 'Tanh' },
  { value: 'relu', label: 'ReLU' },
]

/** The chart shows 10^MIN_EXP … 10^0. Smaller gradients are drawn as a thin bar at the floor. */
const MIN_EXP = -10

/** How much of the learning signal reaches each layer of a deep chain. */
export default function VanishingTeaser() {
  const [activation, setActivation] = useState<ChainActivation>('sigmoid')
  const [depth, setDepth] = useState(4)
  const { relativeGradient } = chainGradients(activation, depth)
  const first = relativeGradient[0]

  const exponent = (v: number) => Math.max(MIN_EXP, Math.log10(Math.max(v, 1e-12)))

  const ratioText =
    first >= 0.999
      ? 'the same size as'
      : first < 1e-9
        ? 'less than a billionth of'
        : `about ${(1 / first).toLocaleString('en-US', { maximumSignificantDigits: 2 })} times smaller than`

  return (
    <Playground
      title="How much learning signal reaches the first layer?"
      description="A chain of one-neuron layers, every weight 1. Bars show the gradient at each layer, compared with the last layer. The scale is logarithmic: each grid line is 100 times smaller."
      onReset={() => {
        setActivation('sigmoid')
        setDepth(4)
      }}
      legend={[{ label: 'gradient reaching this layer (last layer = 1)', color: 'var(--viz-gradient)', shape: 'square' }]}
      readout={
        <Readout>
          <p>
            With {depth} {OPTIONS.find((o) => o.value === activation)?.label} layers, the first layer gets a gradient{' '}
            <strong>{ratioText}</strong> the last layer’s ({first.toExponential(1)}).
            {first < 1e-4 ? ' Its weights will barely move, so the first layers learn very slowly.' : ''}
            {activation === 'relu' ? ' ReLU’s slope is exactly 1 for positive inputs, so the signal passes through unchanged.' : ''}
          </p>
        </Readout>
      }
      controls={
        <>
          <Segmented label="Activation in every layer" value={activation} options={OPTIONS} onChange={setActivation} />
          <ParamSlider
            label="Number of layers"
            value={depth}
            min={2}
            max={20}
            step={1}
            description="How many layers the signal travels back through."
            format={(v) => v.toFixed(0)}
            valueText={(v) => `${v.toFixed(0)} layers`}
            onChange={setDepth}
          />
        </>
      }
      footer={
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
      }
    >
      <Plot
        xDomain={[0.5, depth + 0.5]}
        yDomain={[MIN_EXP, 0.4]}
        xLabel="layer (1 = input side, last = output side)"
        yLabel="gradient (log scale)"
        yTicks={5}
        xTickFormat={(v) => (Number.isInteger(v) ? String(v) : '')}
        yTickFormat={(v) => (v === 0 ? '1' : `1e${v}`)}
        label={`Gradient per layer. The first layer receives ${first.toExponential(1)} of the last layer's gradient.`}
        aspectRatio={2}
      >
        {({ x, y }) =>
          relativeGradient.map((g, k) => {
            const top = y(exponent(g))
            return (
              <rect
                key={k}
                x={x(k + 1 - 0.35)}
                y={top}
                width={x(k + 1 + 0.35) - x(k + 1 - 0.35)}
                height={Math.max(1, y(MIN_EXP) - top)}
                fill="var(--viz-gradient)"
              />
            )
          })
        }
      </Plot>
    </Playground>
  )
}
