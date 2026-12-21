import { useState } from 'react'

import {
  Legend,
  PetPlot,
  petX,
  petY,
  Readout,
  RegionGrid,
  SWATCH,
  TryThis,
  TryThisList,
} from '../../-track-supervised'

import { PET_SAMPLES, rootQuestion } from './forest-shared'

import { InteractivePanel } from '@/components/ml-explainer'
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
    <InteractivePanel
      title="Draw a bootstrap sample"
      description={`Pick ${N} pets at random from the ${N}, putting each one back after you pick it. Then grow one full tree on that sample.`}
    >
      <div className="grid gap-5">
        <Legend
          items={[
            { label: 'Picked (×2 = picked twice)', swatch: SWATCH.class0 },
            { label: 'Left out of this sample', swatch: <circle cx={8} cy={8} r={5} fill="var(--ml-class-0)" fillOpacity={0.25} /> },
            { label: 'Tree says cat', swatch: SWATCH.area('var(--ml-class-0)') },
            { label: 'Tree says dog', swatch: SWATCH.area('var(--ml-class-1)') },
          ]}
        />
        <PetPlot
          label={`Bootstrap sample ${seed}: ${unique} different pets picked, ${left} left out. The tree's first question is ${rootQuestion(tree)}`}
          pets={PETS}
          markerProps={(_, i) => ({ faded: counts[i] === 0, highlighted: counts[i] > 1 })}
          background={<RegionGrid columns={60} rows={42} predict={(w, h) => predictClass(tree, [w, h])} />}
        >
          {PETS.map((pet, i) =>
            counts[i] > 1 ? (
              <text
                key={i}
                x={petX(pet.weight) + 8}
                y={petY(pet.height) - 6}
                className="fill-foreground font-mono text-[11px] font-semibold"
                pointerEvents="none"
              >
                ×{counts[i]}
              </text>
            ) : null,
          )}
        </PetPlot>

        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={drawNext}>Draw a new sample</Button>
          <span className="text-muted-foreground font-mono text-xs">sample #{seed}</span>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <Stat label="Different pets picked" value={`${unique} of ${N}`} />
          <Stat label="Left out (out of bag)" value={`${left} (${Math.round((left / N) * 100)}%)`} />
          <Stat label="Most picks of one pet" value={`×${maxCount}`} />
        </div>

        <div>
          <p className="text-muted-foreground mb-1 text-xs">First question of the tree, sample by sample:</p>
          <ol className="flex flex-wrap gap-1.5 font-mono text-xs">
            {history.map((q, i) => (
              <li key={i} className="bg-muted rounded-md px-2 py-1">
                {q}
              </li>
            ))}
          </ol>
        </div>

        <Readout>
          This sample has {N} picks, but only <strong>{unique} different pets</strong>; {left} pets were never picked. The
          tree grown on it starts with “{rootQuestion(tree)}”. Draw again: a slightly different sample can give a
          different first question and quite different boxes.
        </Readout>

        <TryThisList>
          <TryThis done={history.length >= 3}>Draw at least 3 samples. Does the first question stay the same?</TryThis>
          <TryThis done={maxCount >= 3}>Find a sample in which one pet is picked 3 or more times.</TryThis>
        </TryThisList>
      </div>
    </InteractivePanel>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-muted/50 rounded-lg px-4 py-3">
      <p className="text-muted-foreground text-xs">{label}</p>
      <p className="font-mono text-lg font-semibold tabular-nums">{value}</p>
    </div>
  )
}
