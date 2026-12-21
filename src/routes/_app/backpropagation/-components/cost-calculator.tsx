import { useState } from 'react'

import { InteractivePanel } from '@/components/ml-explainer'
import { ParamSlider, Readout } from '@/routes/_app/perceptron/-components/kit'

const EXAMPLES: [number, string][] = [
  [17, 'the XOR network from the last lesson'],
  [1e5, 'a small image classifier'],
  [1.75e11, 'GPT-3'],
]

function describe(n: number) {
  if (n >= 1e9) return `${(n / 1e9).toLocaleString('en-US', { maximumSignificantDigits: 3 })} billion`
  if (n >= 1e6) return `${(n / 1e6).toLocaleString('en-US', { maximumSignificantDigits: 3 })} million`
  return Math.round(n).toLocaleString('en-US')
}

/** Figure 3: how much work "nudge every weight" costs, compared with one backward pass. */
export default function CostCalculator() {
  const [exponent, setExponent] = useState(5)
  const weights = 10 ** exponent
  const nearest = EXAMPLES.reduce((best, e) => (Math.abs(Math.log10(e[0]) - exponent) < Math.abs(Math.log10(best[0]) - exponent) ? e : best))

  return (
    <InteractivePanel
      title="Figure 3 · Why not just nudge every weight?"
      description="Count the forward passes needed to get every gradient once."
    >
      <div className="grid gap-5">
        <ParamSlider
          label="Number of weights in the network"
          value={exponent}
          min={1}
          max={11.25}
          step={0.25}
          format={(v) => describe(10 ** v)}
          onChange={setExponent}
        />
        <div className="grid grid-cols-2 gap-3 text-center">
          <div className="bg-muted/50 rounded-lg p-3 ">
            <p className="text-muted-foreground text-xs">Nudge each weight</p>
            <p className="font-mono text-lg font-semibold">{describe(weights + 1)}</p>
            <p className="text-muted-foreground text-xs">forward passes</p>
          </div>
          <div className="bg-muted/50 rounded-lg p-3 ">
            <p className="text-muted-foreground text-xs">Backpropagation</p>
            <p className="font-mono text-lg font-semibold">≈ 3</p>
            <p className="text-muted-foreground text-xs">passes’ worth of work (1 forward + 1 backward)</p>
          </div>
        </div>
        <Readout>
          With {describe(weights)} weights (about the size of {nearest[1]}), nudging gives one gradient per extra forward pass,
          so one training step needs {describe(weights + 1)} passes. Backprop gets <em>all</em> {describe(weights)} gradients
          from one forward and one backward pass. The backward pass costs about twice a forward pass, so the total is about 3
          passes: roughly {describe((weights + 1) / 3)} times less work.
        </Readout>
      </div>
    </InteractivePanel>
  )
}
