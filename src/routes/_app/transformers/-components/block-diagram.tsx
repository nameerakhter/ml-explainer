import { useState } from 'react'

import { Playground, Readout } from '@/components/lesson'
import { layerNorm } from '@/lib/ml/transformer'
import { cn } from '@/lib/utils'
import { TryThis } from '@/routes/_app/perceptron/-components/kit'

type PartId = 'attention' | 'norm1' | 'feed-forward' | 'norm2'

// A made-up 4-number example for the first add & norm.
const WORD = [1, 2, 3, 4]
const FROM_ATTENTION = [1, 0, 1, 0]
const SUM = WORD.map((v, i) => v + FROM_ATTENTION[i])
const NORMED = layerNorm(SUM)

const list = (values: number[]) => `[${values.map((v) => Number(v.toFixed(2))).join(', ')}]`

const PARTS: Record<PartId, { label: string; short: string; color: string; body: React.ReactNode }> = {
  attention: {
    label: 'Masked self-attention',
    short: 'Words look at each other',
    color: 'var(--viz-gradient)',
    body: (
      <>
        Every word looks at the words before it (and itself) and collects information from the ones
        that matter. In &quot;the cat sat because <em>it</em> was tired&quot;, attention lets
        &quot;it&quot; pull in information from &quot;cat&quot;. This is the only part where words
        talk to each other.
      </>
    ),
  },
  norm1: {
    label: 'Add & norm',
    short: 'Keep the original, then tidy up',
    color: 'var(--viz-model)',
    body: (
      <>
        <strong>Add:</strong> the block adds what attention found to the word&apos;s old vector, so
        nothing is thrown away. <strong>Norm:</strong> it rescales the result to average 0 and
        spread 1, so numbers stay in a safe range. Example: {list(WORD)} + {list(FROM_ATTENTION)} ={' '}
        {list(SUM)}, and after norm {list(NORMED)}.
      </>
    ),
  },
  'feed-forward': {
    label: 'Feed-forward network',
    short: 'Each word thinks on its own',
    color: 'var(--viz-highlight)',
    body: (
      <>
        A small two-layer neural network runs on each word separately, with the same weights for
        every word. Attention gathered the clues; this part processes them. It usually widens the
        vector 4 times, applies a bend, and shrinks it back.
      </>
    ),
  },
  norm2: {
    label: 'Add & norm',
    short: 'Keep the input, then tidy up',
    color: 'var(--viz-model)',
    body: (
      <>
        The same two moves again: add the feed-forward output to what went into it, then normalize.
        The result has the same size as the input, so it can go straight into the next block.
      </>
    ),
  },
}

const ORDER: PartId[] = ['attention', 'norm1', 'feed-forward', 'norm2']

export default function BlockDiagram() {
  const [selected, setSelected] = useState<PartId | null>(null)
  const [seen, setSeen] = useState<ReadonlySet<PartId>>(() => new Set())
  const part = selected ? PARTS[selected] : null

  const select = (id: PartId) => {
    setSelected(id)
    setSeen((prev) => new Set([...prev, id]))
  }

  return (
    <Playground
      title="Inside one transformer block"
      description="Click each part, from top to bottom, to read what it does."
      legend={[
        { label: 'attention', color: PARTS.attention.color, shape: 'square' },
        { label: 'add & norm', color: PARTS.norm1.color, shape: 'square' },
        { label: 'feed-forward', color: PARTS['feed-forward'].color, shape: 'square' },
        { label: 'skip path (the old vector goes around)', color: 'var(--foreground)', shape: 'dashed' },
      ]}
      readout={
        <Readout>
          {part ? (
            <>
              <p className="font-semibold">{part.label}</p>
              <p>{part.body}</p>
            </>
          ) : (
            'Nothing is selected yet. Click a part of the block.'
          )}
        </Readout>
      }
      footer={
        <TryThis
          goals={[
            { id: 'all', label: 'Open all four parts.', done: seen.size === 4 },
            {
              id: 'mix',
              label: 'Find the only part where words share information.',
              done: selected === 'attention',
            },
          ]}
        />
      }
    >
      <div className="mx-auto flex max-w-sm flex-col items-stretch">
        <Flow>one vector per word goes in</Flow>
        <Skipped>
          <PartButton id="attention" selected={selected} onSelect={select} />
          <Arrow />
          <PartButton id="norm1" selected={selected} onSelect={select} />
        </Skipped>
        <Arrow />
        <Skipped>
          <PartButton id="feed-forward" selected={selected} onSelect={select} />
          <Arrow />
          <PartButton id="norm2" selected={selected} onSelect={select} />
        </Skipped>
        <Flow>one vector per word comes out (same size)</Flow>
        <p className="mt-2 text-center text-xs text-muted-foreground">
          Parts in order: {ORDER.map((id) => PARTS[id].label).join(' → ')}
        </p>
      </div>
    </Playground>
  )
}

function Flow({ children }: React.PropsWithChildren) {
  return <p className="py-1 text-center text-sm text-muted-foreground">{children}</p>
}

function Arrow() {
  return (
    <span aria-hidden="true" className="py-0.5 text-center text-muted-foreground">
      ↓
    </span>
  )
}

/** A pair of parts with a dashed bracket: the input also skips past the first part into "add". */
function Skipped({ children }: React.PropsWithChildren) {
  return (
    <div className="relative flex flex-col pr-10">
      <Arrow />
      {children}
      <span
        aria-hidden="true"
        className="absolute top-3 right-3 bottom-8 w-5 rounded-r-lg border-y-2 border-r-2 border-dashed border-foreground/50"
      />
    </div>
  )
}

function PartButton({
  id,
  selected,
  onSelect,
}: {
  id: PartId
  selected: PartId | null
  onSelect: (id: PartId) => void
}) {
  const part = PARTS[id]
  return (
    <button
      type="button"
      aria-pressed={selected === id}
      onClick={() => onSelect(id)}
      className={cn(
        'cursor-pointer rounded-lg border-2 border-l-8 bg-background px-4 py-3 text-left transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50',
        selected === id && 'bg-accent',
      )}
      style={{ borderColor: part.color }}
    >
      <span className="block text-sm font-semibold">{part.label}</span>
      <span className="block text-xs text-muted-foreground">{part.short}</span>
    </button>
  )
}
