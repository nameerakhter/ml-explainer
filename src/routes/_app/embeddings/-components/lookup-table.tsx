import { useState } from 'react'

import { fmt, fmtVector } from './shared'

import { Playground, Readout, TryThis, Value } from '@/components/lesson'
import { getWord } from '@/lib/ml/datasets/words'
import { oneHot, rowTimesMatrix } from '@/lib/ml/embeddings'
import { cn } from '@/lib/utils'

const VOCABULARY = ['king', 'queen', 'dog', 'cat', 'apple', 'car']
const MATRIX = VOCABULARY.map((word) => getWord(word).vector)

export default function LookupTable() {
  const [index, setIndex] = useState(0)
  const row = oneHot(index, VOCABULARY.length)
  const output = rowTimesMatrix(row, MATRIX)
  const word = VOCABULARY[index]

  return (
    <Playground
      title="The embedding lookup table"
      description="A tiny vocabulary of 6 words. Pick one and follow it through the table."
      legend={[
        { label: 'the picked row', color: 'var(--primary)', shape: 'area' },
      ]}
      onReset={() => setIndex(0)}
      readout={
        <Readout>
          <p>
            <strong>{word}</strong> has ID <Value>{index}</Value>. Its one-hot
            row is <Value>[{row.join(', ')}]</Value>. Multiplying keeps only row{' '}
            {index} of the table: <Value>{fmtVector(output)}</Value>.
          </p>
        </Readout>
      }
      footer={
        <>
          <TryThis done={row[row.length - 1] === 1}>
            Make the 1 sit in the last position.
          </TryThis>
          <TryThis done={output.every((value) => value < 0)}>
            Find the word whose two numbers are both negative.
          </TryThis>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <div
          role="group"
          aria-label="Pick a word"
          className="flex flex-wrap gap-2"
        >
          {VOCABULARY.map((item, i) => (
            <button
              key={item}
              type="button"
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
              className={cn(
                'min-h-11 rounded-lg border px-4 text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                i === index
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'bg-background hover:bg-muted',
              )}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto">
          <table className="tabular w-full text-center text-sm">
            <caption className="sr-only">
              One-hot values next to the embedding table, one row per word
            </caption>
            <thead className="text-xs text-muted-foreground">
              <tr>
                <th scope="col" className="px-2 py-1 text-left font-medium">
                  Word (ID)
                </th>
                <th scope="col" className="px-2 py-1 font-medium">
                  One-hot
                </th>
                <th scope="col" className="px-2 py-1 font-medium">
                  Number 1
                </th>
                <th scope="col" className="px-2 py-1 font-medium">
                  Number 2
                </th>
              </tr>
            </thead>
            <tbody>
              {VOCABULARY.map((item, i) => (
                <tr
                  key={item}
                  className={cn(
                    'border-t',
                    i === index ? 'bg-primary/15 font-semibold' : null,
                  )}
                >
                  <th scope="row" className="p-2  text-left font-medium">
                    {item} ({i})
                  </th>
                  <td className="p-2 ">× {row[i]}</td>
                  <td className="p-2 ">{fmt(MATRIX[i][0])}</td>
                  <td className="p-2 ">{fmt(MATRIX[i][1])}</td>
                </tr>
              ))}
              <tr className="border-t-2 font-semibold">
                <th scope="row" className="p-2  text-left">
                  Sum
                </th>
                <td />
                <td className="p-2 ">{fmt(output[0])}</td>
                <td className="p-2 ">{fmt(output[1])}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </Playground>
  )
}
