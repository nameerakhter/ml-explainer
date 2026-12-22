import { useState } from 'react'

import { fmt, fmtVector, GROUP_LEGEND, WordSelect } from './shared'
import { WordMap } from './word-map'

import { Playground, Readout, TryThis, Value } from '@/components/lesson'
import { getWord, WORDS, type WordVector } from '@/lib/ml/datasets/words'
import { cosineSimilarity, length, nearestNeighbors } from '@/lib/ml/embeddings'

const NAMES = WORDS.map((item) => item.word)

export default function NeighborMap() {
  const [words, setWords] = useState<WordVector[]>(WORDS)
  const [selected, setSelected] = useState('puppy')

  const current = words.find((item) => item.word === selected)!
  const neighbors = nearestNeighbors(current.vector, words, 3, [selected])

  const cat = words.find((item) => item.word === 'cat')!
  const catNeighbor = nearestNeighbors(cat.vector, words, 1, ['cat'])[0]

  const start = getWord(selected).vector
  const slidStraight =
    Math.abs(length(current.vector) - length(start)) >= 2 &&
    cosineSimilarity(current.vector, start) > 0.996

  return (
    <Playground
      title="A word map you can rearrange"
      description="Tap a word (or use the menu), then drag it. Arrow keys also move the picked word. This is a toy: we placed every word by hand."
      legend={[
        ...GROUP_LEGEND,
        {
          label: 'arrow to the picked word',
          color: 'var(--foreground)',
          shape: 'line',
        },
        {
          label: 'its 3 nearest words',
          color: 'var(--viz-highlight)',
          shape: 'dashed',
        },
      ]}
      onReset={() => {
        setWords(WORDS)
        setSelected('puppy')
      }}
      readout={
        <Readout>
          <p>
            <strong>{selected}</strong> is at{' '}
            <Value>{fmtVector(current.vector)}</Value>, with arrow length{' '}
            <Value>{fmt(length(current.vector))}</Value>. Its nearest words are{' '}
            {neighbors.map((item, index) => (
              <span key={item.word}>
                {index > 0 ? ', ' : ''}
                <strong>{item.word}</strong> (
                <Value>{fmt(item.similarity, 3)}</Value>)
              </span>
            ))}
            .
          </p>
        </Readout>
      }
      controls={
        <WordSelect
          label="Picked word"
          value={selected}
          words={NAMES}
          onChange={setSelected}
        />
      }
      footer={
        <>
          <TryThis done={catNeighbor.group === 'fruit'}>
            Drag <strong>cat</strong> until its nearest word is a fruit.
          </TryThis>
          <TryThis done={slidStraight}>
            Change a word’s arrow length by 2 or more, moving it straight toward
            or away from the center. Do its neighbors change?
          </TryThis>
        </>
      }
    >
      <WordMap
        label="Toy map of 20 words"
        description={`Words as points. ${selected} is nearest to ${neighbors.map((item) => item.word).join(', ')}.`}
        words={words}
        highlighted={[selected, ...neighbors.map((item) => item.word)]}
        segments={[
          ...neighbors.map((item) => ({
            from: [0, 0],
            to: item.vector,
            color: 'var(--viz-highlight)',
            dashed: true,
          })),
          { from: [0, 0], to: current.vector, color: 'var(--foreground)' },
        ]}
        onSelect={setSelected}
        draggable={{
          word: selected,
          onMove: ({ x, y }) =>
            setWords((all) =>
              all.map((item) =>
                item.word === selected ? { ...item, vector: [x, y] } : item,
              ),
            ),
        }}
      />
    </Playground>
  )
}
