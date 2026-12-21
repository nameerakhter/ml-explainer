import { useState } from 'react'

import { PET_COLORS, PetRegions, PetScatter } from '../../-supervised-shared/pet-scatter'

import { PET_SAMPLES, rootQuestion } from './forest-shared'

import { Playground, Readout, Stat, TryThis } from '@/components/lesson'
import { Button } from '@/components/ui/button'
import { PETS } from '@/lib/ml/datasets/pets'
import { bootstrapCounts, bootstrapIndices } from '@/lib/ml/forest'
import { buildClassTree, createRng, predictClass } from '@/lib/ml/trees'

const N = PETS.length

function drawSample(seed: number) {
  const indices = bootstrapIndices(N, createRng(seed * 7919))
  const counts = bootstrapCounts(indices, N)
  const tree = buildClassTree(
    indices.map((i) => PET_SAMPLES[i]),
    { criterion: 'gini', maxDepth: 12, classCount: 2, featureCount: 2 },
  )
  return { counts, tree }
}

/** Draw pets with replacement, train one full tree on them, and see how much it changes. */
export default function BootstrapDraw() {
  const [seed, setSeed] = useState(1)
  const [history, setHistory] = useState<string[]>(() => [rootQuestion(drawSample(1).tree)])

  const { counts, tree } = drawSample(seed)
  const unique = counts.filter((c) => c > 0).length
  const left = N - unique
  const maxCount = Math.max(...counts)

  const drawNext = () => {
    const next = seed + 1
    setSeed(next)
    setHistory((h) => [...h, rootQuestion(drawSample(next).tree)].slice(-6))
  }

  return (
    <Playground
      title="Draw a bootstrap sample"
      description={`Pick ${N} pets at random from the ${N}, putting each one back after you pick it. Then grow one full tree on that sample.`}
      legend={[
        { label: 'Picked once', color: PET_COLORS[0] },
        { label: 'Picked 2+ times (ring, ×n)', color: PET_COLORS[0], shape: 'ring' },
        { label: 'Faded: left out of this sample', color: 'var(--muted-foreground)' },
        { label: 'Tree says cat', color: 'var(--viz-class-a)', shape: 'area' },
        { label: 'Tree says dog', color: 'var(--viz-class-b)', shape: 'area' },
      ]}
      onReset={() => {
        setSeed(1)
        setHistory([rootQuestion(drawSample(1).tree)])
      }}
      readout={
        <Readout>
          <p>
            This sample has {N} picks, but only <strong>{unique} different pets</strong>; {left} pets were never
            picked. The tree grown on it starts with “{rootQuestion(tree)}”. Draw again: a slightly different sample
            can give a different first question and quite different boxes.
          </p>
        </Readout>
      }
      controls={
        <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
          <Button onClick={drawNext}>Draw a new sample</Button>
          <span className="tabular text-xs text-muted-foreground">sample #{seed}</span>
        </div>
      }
      footer={
        <>
          <TryThis done={history.length >= 4}>Draw at least 3 new samples. Does the first question stay the same?</TryThis>
          <TryThis done={seed > 1 && maxCount >= 4}>Find a sample in which one pet is picked 4 or more times.</TryThis>
        </>
      }
    >
      <div className="flex min-w-0 flex-col gap-5">
        <PetScatter
          label={`Bootstrap sample ${seed}: ${unique} different pets picked, ${left} left out. The tree's first question is ${rootQuestion(tree)}`}
          pets={PETS}
          markerProps={(_, i) => ({ faded: counts[i] === 0, highlighted: counts[i] > 1 })}
          background={() => <PetRegions predict={(w, h) => predictClass(tree, [w, h])} />}
        >
          {(plot) => (
            <g aria-hidden="true" pointerEvents="none">
              {PETS.map((pet, i) =>
                counts[i] > 1 ? (
                  <text
                    key={i}
                    x={plot.x(pet.weight) + 8}
                    y={plot.y(pet.height) - 6}
                    className="tabular fill-foreground text-[11px] font-semibold"
                  >
                    ×{counts[i]}
                  </text>
                ) : null,
              )}
            </g>
          )}
        </PetScatter>

        <div className="grid gap-3 sm:grid-cols-3">
          <Stat label="Different pets picked" value={`${unique} of ${N}`} />
          <Stat label="Left out (out of bag)" value={`${left} (${Math.round((left / N) * 100)}%)`} />
          <Stat label="Most picks of one pet" value={`×${maxCount}`} />
        </div>

        <div>
          <p className="mb-1 text-xs text-muted-foreground">First question of the tree, sample by sample:</p>
          <ol className="flex flex-wrap gap-1.5 text-xs">
            {history.map((q, i) => (
              <li key={i} className="tabular rounded-md bg-muted px-2 py-1">
                {q}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Playground>
  )
}
