import { useState } from 'react'

import { Playground, Readout } from '@/components/lesson'
import { Button } from '@/components/ui/button'
import { ParamSlider } from '@/components/viz'
import { applyTemperature, CORPUS, END_TOKEN, generateStep, predictNext } from '@/lib/ml/transformer'
import { cn } from '@/lib/utils'
import { TryThis } from '@/routes/_app/perceptron/-components/kit'

const START = ['the']
const MAX_TOKENS = 14

export default function NextToken() {
  const [tokens, setTokens] = useState<string[]>(START)
  const [temperature, setTemperature] = useState(1)
  const [run, setRun] = useState(1)

  const last = tokens[tokens.length - 1]
  const options = predictNext(last)
  const probabilities = options.length
    ? applyTemperature(
        options.map((o) => o.probability),
        temperature,
      )
    : []
  const finished = last === END_TOKEN || tokens.length >= MAX_TOKENS
  const text = tokens.join(' ')
  const isNew = last === END_TOKEN && !(CORPUS as readonly string[]).includes(text)

  const step = () => setTokens(generateStep(tokens, temperature, run))
  const finishSentence = () => {
    let next = tokens
    while (next[next.length - 1] !== END_TOKEN && next.length < MAX_TOKENS) {
      next = generateStep(next, temperature, run)
    }
    setTokens(next)
  }
  const restart = () => {
    setTokens(START)
    setRun(run + 1)
  }

  return (
    <Playground
      title="Write text one token at a time"
      description="This toy model only looks at the last word. Press the button and watch the loop: predict, pick one, add it, repeat."
      legend={[
        { label: 'chance of each next word (bar length)', color: 'var(--viz-model)', shape: 'square' },
      ]}
      readout={
        <Readout>
          {finished ? (
            <>
              The text is finished: &quot;{text}&quot;.{' '}
              {isNew
                ? 'This sentence is not in the training text. The model stitched it together from word pairs.'
                : last === END_TOKEN
                  ? 'This sentence is copied from the training text.'
                  : 'It hit the length limit before reaching a full stop.'}
            </>
          ) : (
            <>
              The last word is &quot;{last}&quot;. The top guess for the next one is &quot;
              {options[0].token}&quot; with {Math.round(probabilities[0] * 100)}% chance.{' '}
              {temperature < 0.5
                ? 'At this low temperature the model almost always takes a top guess.'
                : temperature > 1.4
                  ? 'At this high temperature rare words get picked more often.'
                  : 'A likely word is favoured, but others can still win.'}
            </>
          )}
        </Readout>
      }
      controls={
        <>
          <ParamSlider
            label="Temperature"
            description="Low = safe and repetitive. High = more surprising."
            value={temperature}
            min={0.1}
            max={2}
            step={0.1}
            onChange={setTemperature}
          />
          <div className="flex flex-wrap items-start gap-2">
            <Button size="sm" onClick={step} disabled={finished}>
              Next token
            </Button>
            <Button size="sm" variant="outline" onClick={finishSentence} disabled={finished}>
              Finish sentence
            </Button>
            <Button size="sm" variant="ghost" onClick={restart}>
              Start again
            </Button>
          </div>
        </>
      }
      footer={
        <TryThis
          goals={[
            {
              id: 'new',
              label: 'Generate a sentence that is not in the training text.',
              done: isNew,
            },
            {
              id: 'cold',
              label: 'Set temperature to 0.2 or lower and watch the top bar grow.',
              done: temperature <= 0.2 && options.length > 1,
            },
          ]}
        />
      }
    >
      <p className="mb-4 flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-sm text-muted-foreground">Text so far:</span>
        {tokens.map((token, i) => (
          <span
            key={i}
            className={cn(
              'rounded-md border bg-background px-2 py-1 font-mono text-sm',
              i === tokens.length - 1 && !finished && 'border-primary bg-accent',
            )}
          >
            {token}
          </span>
        ))}
      </p>
      {options.length && !finished ? (
        <ul className="flex flex-col gap-1.5">
          {options.map((option, i) => (
            <li key={option.token} className="flex items-center gap-2 text-sm">
              <span className="w-12 shrink-0 text-right font-mono">{option.token}</span>
              <span aria-hidden="true" className="h-4 flex-1 rounded bg-muted">
                <span
                  className="block h-full rounded bg-viz-model"
                  style={{ width: `${probabilities[i] * 100}%` }}
                />
              </span>
              <span className="tabular w-12 shrink-0 text-right">
                {(probabilities[i] * 100).toFixed(0)}%
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      <details className="mt-4 text-sm">
        <summary className="cursor-pointer font-medium">
          See all the training text ({CORPUS.length} sentences)
        </summary>
        <ul className="mt-2 font-mono text-muted-foreground">
          {CORPUS.map((sentence) => (
            <li key={sentence}>{sentence}</li>
          ))}
        </ul>
      </details>
    </Playground>
  )
}
