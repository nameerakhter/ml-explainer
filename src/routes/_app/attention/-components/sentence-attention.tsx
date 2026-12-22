import { useState } from 'react'

import {
  ANIMAL_INDEX,
  attentionRow,
  type Ending,
  IT_INDEX,
  sentenceWords,
  STREET_INDEX,
} from './sentence-data'
import WeightBar from './weight-bar'

import { Playground, Readout, TryThis } from '@/components/lesson'
import { cn } from '@/lib/utils'
import Segmented from '@/routes/_app/perceptron/-components/kit/segmented'

/** Click a word to see where it looks. */
export default function SentenceAttention() {
  const [ending, setEnding] = useState<Ending>('tired')
  const [selected, setSelected] = useState<number | null>(null)
  const [seen, setSeen] = useState({ tired: false, wide: false, other: false })

  const words = sentenceWords(ending)
  const shares = selected === null ? null : attentionRow(selected, ending)
  const top = shares ? shares.indexOf(Math.max(...shares)) : null

  const record = (index: number | null, nextEnding: Ending) => {
    if (index === null) return
    if (index === IT_INDEX) setSeen((s) => ({ ...s, [nextEnding]: true }))
    else setSeen((s) => ({ ...s, other: true }))
  }
  const choose = (index: number) => {
    setSelected(index)
    record(index, ending)
  }
  const changeEnding = (next: Ending) => {
    setEnding(next)
    record(selected, next)
  }

  return (
    <Playground
      title="Where does each word look?"
      description="Click a word. The bars show how much attention it gives to the other words."
      legend={[
        { label: 'the word you picked', color: 'var(--primary)', shape: 'ring' },
        { label: 'stronger color and longer bar = more attention', color: 'var(--viz-highlight)', shape: 'area' },
      ]}
      onReset={() => {
        setEnding('tired')
        setSelected(null)
        setSeen({ tired: false, wide: false, other: false })
      }}
      readout={
        <Readout>
          {shares === null || top === null || selected === null
            ? 'No word picked yet. Start with "it".'
            : `"${words[selected]}" looks most at "${words[top]}" (${(shares[top] * 100).toFixed(1)}%). All the shares add up to 100%.`}
        </Readout>
      }
      controls={
        <Segmented
          label="Last word of the sentence"
          value={ending}
          onChange={changeEnding}
          options={[
            { value: 'tired', label: 'tired' },
            { value: 'wide', label: 'wide' },
          ]}
        />
      }
      footer={
        <>
          <TryThis done={seen.tired && ending === 'tired' && selected === IT_INDEX}>
            Click “it” in the “tired” sentence. Which word does it mean?
          </TryThis>
          <TryThis done={seen.tired && seen.wide}>
            Look at “it”, then change “tired” to “wide”. Watch the winner move from “
            {words[ANIMAL_INDEX]}” to “{words[STREET_INDEX]}”.
          </TryThis>
          <TryThis done={seen.other}>Pick a different word and check that its pattern is different.</TryThis>
          <p className="text-muted-foreground text-xs/relaxed">
            Honest label: these numbers are set by hand to show the idea. No trained model produced
            them. A real model also lets each word attend to itself; we leave that out here.
          </p>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap gap-1.5 text-lg">
          {words.map((word, i) => (
            <button
              key={i}
              type="button"
              aria-pressed={selected === i}
              onClick={() => choose(i)}
              className={cn(
                'focus-visible:ring-ring/50 relative cursor-pointer rounded-md border px-2.5 py-1 outline-none focus-visible:ring-3',
                selected === i ? 'border-primary border-2 font-semibold' : 'border-border',
              )}
            >
              <span
                aria-hidden="true"
                className="bg-viz-highlight absolute inset-0 rounded-[inherit]"
                style={{ opacity: shares && top !== null ? (shares[i] / shares[top]) * 0.55 : 0 }}
              />
              <span className="relative">{word}</span>
            </button>
          ))}
        </div>
        {shares && selected !== null ? (
          <div className="flex flex-col gap-1.5">
            {words.map((word, i) =>
              i === selected ? null : <WeightBar key={i} label={word} share={shares[i]} />,
            )}
          </div>
        ) : null}
      </div>
    </Playground>
  )
}
