import { useState } from 'react'

import { StateBars } from './state-bars'

import { Playground, Readout, TryThis, Value } from '@/components/lesson'
import { Button } from '@/components/ui/button'
import { DEMO_CELL, runRnn, stateGap, VOCABULARY, type Word } from '@/lib/ml/recurrent'
import { cn } from '@/lib/utils'

const START: Word[] = ['dog', 'bites', 'man']
const MAX_WORDS = 5

const same = (a: readonly Word[], b: readonly Word[]) => a.join(' ') === b.join(' ')

/** The RNN unrolled: one row per word, the same cell reused on every row. */
export default function UnrolledRnn() {
  const [words, setWords] = useState<Word[]>(START)
  const [step, setStep] = useState(0)
  const [finished, setFinished] = useState<string[]>([])

  const states = runRnn(DEMO_CELL, words)
  const reversed = [...words].reverse()
  const reversedFinal = runRnn(DEMO_CELL, reversed)[words.length]
  const done = words.length > 0 && step === words.length
  const current = states[step]

  const reset = () => {
    setWords(START)
    setStep(0)
    setFinished([])
  }
  const next = () => {
    const nextStep = step + 1
    setStep(nextStep)
    if (nextStep === words.length) setFinished((list) => [...list, words.join(' ')])
  }
  const edit = (nextWords: Word[]) => {
    setWords(nextWords)
    setStep(0)
  }

  return (
    <Playground
      title="Read a sentence, one word at a time"
      description="Build a short sentence, then press Read next word. Watch the three memory numbers change."
      legend={[
        { label: 'Positive number (bar goes right)', color: 'var(--viz-class-a)', shape: 'square' },
        { label: 'Negative number (bar goes left)', color: 'var(--viz-class-b)', shape: 'square' },
      ]}
      onReset={reset}
      readout={
        <Readout>
          <p>
            {step === 0 ? (
              <>Nothing read yet. The memory is all zeros.</>
            ) : (
              <>
                Read <Value>{step}</Value> of <Value>{words.length}</Value> words. The latest was “
                <strong>{words[step - 1]}</strong>”. The memory is now{' '}
                <Value>[{current.map((v) => v.toFixed(2)).join(', ')}]</Value>.
              </>
            )}
          </p>
          {done && words.length > 1 && !same(words, reversed) ? (
            <p>
              Reading the same words backwards (“{reversed.join(' ')}”) would end at{' '}
              <Value>[{reversedFinal.map((v) => v.toFixed(2)).join(', ')}]</Value>.{' '}
              {stateGap(current, reversedFinal) > 0.1
                ? 'Different memory: order matters.'
                : 'Here the two endings are close. Try another sentence.'}
            </p>
          ) : null}
        </Readout>
      }
      controls={
        <>
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium">Add a word (up to {MAX_WORDS})</p>
            <div className="flex flex-wrap gap-2">
              {VOCABULARY.map((word) => (
                <Button
                  key={word}
                  variant="outline"
                  disabled={words.length >= MAX_WORDS}
                  onClick={() => edit([...words, word])}
                >
                  + {word}
                </Button>
              ))}
              <Button variant="ghost" disabled={words.length === 0} onClick={() => edit(words.slice(0, -1))}>
                Remove last
              </Button>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium">Read</p>
            <div className="flex flex-wrap gap-2">
              <Button disabled={step >= words.length} onClick={next}>
                Read next word
              </Button>
              <Button variant="outline" disabled={step === 0} onClick={() => setStep(0)}>
                Start over
              </Button>
            </div>
          </div>
        </>
      }
      footer={
        <>
          <TryThis done={finished.includes('dog bites man')}>Read “dog bites man” to the end.</TryThis>
          <TryThis done={finished.includes('man bites dog')}>
            Now read “man bites dog”. Compare the last memory.
          </TryThis>
        </>
      }
    >
      <ol className="flex flex-col gap-2">
        <Row title="Start" note="empty memory" state={states[0]} active={step === 0} />
        {words.map((word, i) => (
          <Row
            key={i}
            title={word}
            note={`word ${i + 1}`}
            state={i < step ? states[i + 1] : null}
            active={step === i + 1}
          />
        ))}
      </ol>
    </Playground>
  )
}

function Row({
  title,
  note,
  state,
  active,
}: {
  title: string
  note: string
  state: number[] | null
  active: boolean
}) {
  return (
    <li
      className={cn(
        'flex items-center gap-3 rounded-lg border px-3 py-2',
        active ? 'border-primary bg-primary/5' : null,
      )}
    >
      <div className="flex w-16 shrink-0 flex-col">
        <span className="font-semibold">{title}</span>
        <span className="text-xs text-muted-foreground">{note}</span>
      </div>
      {state ? (
        <StateBars state={state} />
      ) : (
        <span className="text-sm text-muted-foreground">not read yet</span>
      )}
    </li>
  )
}
