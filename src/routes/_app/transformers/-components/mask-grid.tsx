import { useState } from 'react'

import { Playground, Readout } from '@/components/lesson'
import { canSee, equalShares } from '@/lib/ml/transformer'
import { cn } from '@/lib/utils'
import { Segmented, TryThis } from '@/routes/_app/perceptron/-components/kit'

const WORDS = ['the', 'cat', 'sat', 'on', 'the', 'mat']

export default function MaskGrid() {
  const [mask, setMask] = useState<'on' | 'off'>('on')
  const [row, setRow] = useState(2)
  const masked = mask === 'on'
  const shares = equalShares(row, WORDS.length, masked)
  const visible = WORDS.filter((_, col) => canSee(row, col, masked))

  return (
    <Playground
      title="The causal mask"
      description="Each row is one word doing the looking. Click a row, then switch the mask off and on."
      legend={[
        { label: 'can look (filled, with its share)', color: 'var(--viz-model)', shape: 'square' },
        { label: 'hidden by the mask (✕)', color: 'var(--viz-axis)', shape: 'cross' },
      ]}
      readout={
        <Readout>
          Word {row + 1}, &quot;{WORDS[row]}&quot;, can look at {visible.length} of {WORDS.length}{' '}
          words: {visible.join(', ')}.{' '}
          {masked
            ? 'It cannot peek at later words, because when the model generates text they do not exist yet.'
            : row === WORDS.length - 1
              ? 'It is the last word, so the mask changes nothing for this row.'
              : 'With no mask it can read the future, including the very word it is supposed to predict. That is cheating.'}
        </Readout>
      }
      controls={
        <Segmented
          label="Causal mask"
          value={mask}
          options={[
            { value: 'on', label: 'On' },
            { value: 'off', label: 'Off' },
          ]}
          onChange={setMask}
        />
      }
      footer={
        <TryThis
          goals={[
            { id: 'first', label: 'Find the word that can only look at itself.', done: masked && row === 0 },
            { id: 'cheat', label: 'Turn the mask off and let "the" (word 1) see the whole sentence.', done: !masked && row === 0 },
          ]}
        />
      }
    >
      <div className="overflow-x-auto">
        <table className="mx-auto border-separate border-spacing-1 text-center text-xs">
          <caption className="sr-only">Which words each word can look at</caption>
          <thead>
            <tr>
              <th scope="col" className="pr-2 text-right font-normal text-muted-foreground">
                looks at →
              </th>
              {WORDS.map((word, col) => (
                <th key={col} scope="col" className="w-11 font-medium">
                  {word}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {WORDS.map((word, r) => (
              <tr key={r}>
                <th scope="row">
                  <button
                    type="button"
                    aria-pressed={r === row}
                    onClick={() => setRow(r)}
                    className={cn(
                      'w-full cursor-pointer rounded-md border px-2 py-1 font-medium outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50',
                      r === row && 'border-primary bg-accent',
                    )}
                  >
                    {r + 1}. {word}
                  </button>
                </th>
                {WORDS.map((_, col) => {
                  const allowed = canSee(r, col, masked)
                  return (
                    <td
                      key={col}
                      className={cn(
                        'tabular h-9 rounded-md border',
                        allowed ? 'bg-viz-model/20' : 'bg-muted text-muted-foreground',
                        r === row && 'border-primary',
                      )}
                    >
                      {allowed ? (
                        r === row ? `${Math.round(shares[col] * 100)}%` : <span className="sr-only">can look</span>
                      ) : (
                        <span>
                          <span aria-hidden="true">✕</span>
                          <span className="sr-only">hidden</span>
                        </span>
                      )}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        The percentages pretend every visible word is equally useful. A real model learns unequal
        shares.
      </p>
    </Playground>
  )
}
