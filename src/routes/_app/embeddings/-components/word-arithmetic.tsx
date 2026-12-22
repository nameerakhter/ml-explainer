import { useState } from 'react'

import { fmt, fmtVector, GROUP_LEGEND, WordSelect } from './shared'
import { WordMap } from './word-map'

import { Playground, Readout, TryThis, Value } from '@/components/lesson'
import { getWord, WORDS } from '@/lib/ml/datasets/words'
import { analogyVector, nearestNeighbors } from '@/lib/ml/embeddings'

const NAMES = WORDS.map((item) => item.word)

export default function WordArithmetic() {
  const [[a, b, c], setSum] = useState<string[]>(['king', 'man', 'woman'])

  const va = getWord(a).vector
  const vb = getWord(b).vector
  const vc = getWord(c).vector
  const result = analogyVector(va, vb, vc)
  const [best] = nearestNeighbors(result, WORDS, 1, [a, b, c])
  const [bestOfAll] = nearestNeighbors(result, WORDS, 1)

  const is = (x: string, y: string, z: string) => a === x && b === y && c === z

  function set(index: number, word: string) {
    setSum((sum) => sum.map((old, i) => (i === index ? word : old)))
  }

  return (
    <Playground
      title="Word arithmetic"
      description="Build a sum of three words. The cross marks where it lands."
      legend={[
        ...GROUP_LEGEND,
        { label: 'result', color: 'var(--viz-highlight)', shape: 'cross' },
        {
          label: 'step from the 2nd word to the 3rd',
          color: 'var(--foreground)',
          shape: 'line',
        },
        {
          label: 'same step, taken from the 1st word',
          color: 'var(--viz-highlight)',
          shape: 'dashed',
        },
      ]}
      onReset={() => setSum(['king', 'man', 'woman'])}
      readout={
        <Readout>
          <p>
            <strong>
              {a} − {b} + {c}
            </strong>{' '}
            = <Value>{fmtVector(va)}</Value> − <Value>{fmtVector(vb)}</Value> +{' '}
            <Value>{fmtVector(vc)}</Value> = <Value>{fmtVector(result)}</Value>.
          </p>
          <p>
            The nearest word, not counting the three you used, is{' '}
            <strong>{best.word}</strong> (similarity{' '}
            <Value>{fmt(best.similarity, 3)}</Value>).
            {bestOfAll.word === best.word ? null : (
              <>
                {' '}
                If we counted them, <strong>{bestOfAll.word}</strong> would win.
              </>
            )}
          </p>
        </Readout>
      }
      controls={
        <div className="grid grid-cols-3 gap-3 sm:col-span-2">
          <WordSelect
            label="Start with"
            value={a}
            words={NAMES}
            onChange={(word) => set(0, word)}
          />
          <WordSelect
            label="− take away"
            value={b}
            words={NAMES}
            onChange={(word) => set(1, word)}
          />
          <WordSelect
            label="+ add"
            value={c}
            words={NAMES}
            onChange={(word) => set(2, word)}
          />
        </div>
      }
      footer={
        <>
          <TryThis done={is('puppy', 'dog', 'cat') && best.word === 'kitten'}>
            What is the cat version of a puppy? Build{' '}
            <strong>puppy − dog + cat</strong>.
          </TryThis>
          <TryThis done={best.word === 'princess' && a === 'prince'}>
            Start with <strong>prince</strong> and land on{' '}
            <strong>princess</strong>.
          </TryThis>
        </>
      }
    >
      <WordMap
        label="Toy word map showing a vector sum"
        description={`${a} minus ${b} plus ${c} lands nearest to ${best.word}.`}
        words={WORDS}
        highlighted={[a, b, c, best.word]}
        segments={[
          { from: vb, to: vc, color: 'var(--foreground)' },
          { from: va, to: result, color: 'var(--viz-highlight)', dashed: true },
        ]}
        marker={result}
      />
    </Playground>
  )
}
