import { useState } from 'react'

import { Playground, Readout, Stat } from '@/components/lesson'
import { ParamSlider } from '@/components/viz'
import { TryThis } from '@/routes/_app/perceptron/-components/kit'

const EXAMPLES: [number, string][] = [
  [17, 'the XOR network from the last lesson'],
  [1e5, 'a small image classifier'],
  [1.75e11, 'GPT-3'],
]

function describe(n: number) {
  if (n >= 1e9)
    return `${(n / 1e9).toLocaleString('en-US', { maximumSignificantDigits: 3 })} billion`
  if (n >= 1e6)
    return `${(n / 1e6).toLocaleString('en-US', { maximumSignificantDigits: 3 })} million`
  return Math.round(n).toLocaleString('en-US')
}

/** How much work "nudge every weight" costs, compared with one backward pass. */
export default function CostCalculator() {
  const [exponent, setExponent] = useState(5)
  const weights = 10 ** exponent
  const nearest = EXAMPLES.reduce((best, e) =>
    Math.abs(Math.log10(e[0]) - exponent) <
    Math.abs(Math.log10(best[0]) - exponent)
      ? e
      : best,
  )

  return (
    <Playground
      title="Why not just nudge every weight?"
      description="Slide the number of weights and count the forward passes needed to get every gradient once."
      legend={[
        {
          label: 'nudging: one extra forward pass per weight',
          color: 'var(--viz-error)',
          shape: 'square',
        },
        {
          label: 'backprop: about 3 passes in total',
          color: 'var(--viz-gradient)',
          shape: 'square',
        },
      ]}
      readout={
        <Readout>
          With {describe(weights)} weights (about the size of {nearest[1]}),
          nudging gives one gradient per extra forward pass, so one training
          step needs {describe(weights + 1)} passes. Backprop gets <em>all</em>{' '}
          {describe(weights)} gradients from one forward and one backward pass.
          The backward pass costs about twice a forward pass, so the total is
          about 3 passes: roughly {describe((weights + 1) / 3)} times less work.
        </Readout>
      }
      controls={
        <ParamSlider
          className="sm:col-span-2"
          label="Number of weights in the network"
          description="Slide from a tiny network to a huge one."
          value={exponent}
          min={1}
          max={11.25}
          step={0.25}
          format={(v) => describe(10 ** v)}
          valueText={(v) => `${describe(10 ** v)} weights`}
          onChange={setExponent}
        />
      }
      footer={
        <TryThis
          goals={[
            {
              id: 'small',
              label:
                'Slide down to the XOR network (17 weights). Is nudging still cheap?',
              done: nearest[0] === 17 && exponent < 1.5,
            },
            {
              id: 'big',
              label:
                'Slide up to GPT-3 size. How many forward passes would nudging need?',
              done: exponent >= 11,
            },
          ]}
        />
      }
    >
      <div className="grid grid-cols-2 gap-3">
        <Stat
          label="Nudge each weight"
          value={
            <span style={{ color: 'var(--viz-error)' }}>
              {describe(weights + 1)}
            </span>
          }
          hint="forward passes"
        />
        <Stat
          label="Backpropagation"
          value={<span style={{ color: 'var(--viz-gradient)' }}>≈ 3</span>}
          hint="passes’ worth of work (1 forward + 1 backward)"
        />
      </div>
    </Playground>
  )
}
