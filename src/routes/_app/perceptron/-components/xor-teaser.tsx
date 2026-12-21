import { useState } from 'react'

import { TryThis } from './kit'
import LinePlayground from './line-playground'

import { Button } from '@/components/ui/button'
import { XOR_CORNERS } from '@/lib/ml/datasets/xor'
import { countMistakes, trainPerceptron, type PerceptronParams } from '@/lib/ml/perceptron'

/** A vertical line at switch A = 0.5: 2 of the 4 corners wrong. */
const START: PerceptronParams = { w1: 1, w2: 0, b: -0.5 }

/** Figure 4: one line cannot solve XOR. */
export default function XorTeaser() {
  const [params, setParams] = useState<PerceptronParams>(START)
  const [ruleResult, setRuleResult] = useState<number[] | null>(null)
  const mistakes = countMistakes(params, XOR_CORNERS)

  const letRuleTry = () => {
    const result = trainPerceptron(params, XOR_CORNERS, 0.5, 50)
    setParams(result.params)
    setRuleResult(result.mistakesPerEpoch)
  }

  return (
    <LinePlayground
      title="Figure 4 · The hallway light: one neuron against XOR"
      description="Light on (red square) when exactly one switch is up. Try to put both red squares on one side of a single line, and both blue circles on the other."
      data={XOR_CORNERS}
      params={params}
      onChange={(next) => {
        setParams(next)
        setRuleResult(null)
      }}
      xDomain={[-0.25, 1.25]}
      yDomain={[-0.25, 1.25]}
      names={['switch A', 'switch B']}
      classNames={['light off', 'light on']}
    >
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="outline" onClick={letRuleTry}>
          Let the learning rule try (50 passes)
        </Button>
        {ruleResult ? (
          <p className="text-muted-foreground text-sm" role="status">
            {ruleResult.length} passes. Mistakes in the last 5 passes:{' '}
            <span className="text-foreground font-mono">{ruleResult.slice(-5).join(', ')}</span>. It never reaches 0, so
            the rule never stops.
          </p>
        ) : null}
      </div>
      <TryThis
        goals={[
          { id: 'three', label: 'Get 3 of the 4 corners right.', done: mistakes <= 1 },
          {
            id: 'rule',
            label: 'Run the learning rule. Check its last 5 passes: does any of them reach 0 mistakes?',
            done: ruleResult !== null && ruleResult.slice(-5).every((m) => m > 0),
          },
        ]}
      />
    </LinePlayground>
  )
}
