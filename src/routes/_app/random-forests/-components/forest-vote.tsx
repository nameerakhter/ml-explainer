import { useMemo, useState } from 'react'

import {
  CLASS_COLORS,
  Legend,
  ParamSlider,
  PetPlot,
  petX,
  petY,
  Readout,
  RegionGrid,
  SWATCH,
  TryThis,
  TryThisList,
} from '../../-track-supervised'

import { MiniTreeMap, PET_SAMPLES } from './forest-shared'

import { InteractivePanel } from '@/components/ml-explainer'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { PET_CLASSES, PETS } from '@/lib/ml/datasets/pets'
import { buildForest, forestVote, outOfBagAccuracy, singleTreeOutOfBagAccuracy } from '@/lib/ml/forest'
import { predictClass } from '@/lib/ml/trees'

const MAX_TREES = 50
const MINI_COUNT = 6

/** A forest votes. Slide the number of trees and click the map to ask about one pet. */
export default function ForestVote() {
  const [treeCount, setTreeCount] = useState(1)
  const [seed, setSeed] = useState(1)
  const [randomFeatures, setRandomFeatures] = useState(true)
  const [query, setQuery] = useState({ weight: 6.4, height: 27 })
  const [rerolled, setRerolled] = useState(false)

  const forest = useMemo(
    () =>
      buildForest(PET_SAMPLES, {
        treeCount: MAX_TREES,
        seed,
        criterion: 'gini',
        maxDepth: 12,
        classCount: 2,
        featureCount: 2,
        maxFeatures: randomFeatures ? 1 : 2,
      }),
    [seed, randomFeatures],
  )
  const trees = forest.slice(0, treeCount)
  const vote = forestVote(trees, [query.weight, query.height], 2)
  const treeVotes = trees.map((t) => predictClass(t.tree, [query.weight, query.height]).label)
  const forestOob = outOfBagAccuracy(trees, PET_SAMPLES, 2)
  const singleOob = singleTreeOutOfBagAccuracy(forest, PET_SAMPLES)
  const dogShare = vote.votes[1] / treeCount

  return (
    <InteractivePanel
      title="Let the forest vote"
      description="Every tree was grown on its own bootstrap sample. Click the map to place a pet and see how the trees vote."
    >
      <div className="grid gap-5">
        <Legend
          items={[
            { label: 'Most trees say cat', swatch: SWATCH.area('var(--ml-class-0)') },
            { label: 'Most trees say dog', swatch: SWATCH.area('var(--ml-class-1)') },
            { label: 'Pale = close vote', swatch: <rect x={2} y={2} width={12} height={12} rx={2} fill="var(--ml-class-1)" fillOpacity={0.08} /> },
            { label: 'Your pet', swatch: <path d="M8,2 L14,8 L8,14 L2,8 Z" fill="var(--foreground)" /> },
          ]}
        />
        <PetPlot
          label={`Forest of ${treeCount} trees. At ${query.weight.toFixed(1)} kg and ${query.height.toFixed(1)} cm, ${vote.votes[0]} trees say cat and ${vote.votes[1]} say dog.`}
          pets={PETS}
          onPick={setQuery}
          background={<RegionGrid columns={60} rows={42} predict={(w, h) => forestVote(trees, [w, h], 2)} />}
        >
          <path
            d={`M${petX(query.weight)},${petY(query.height) - 10} l10,10 l-10,10 l-10,-10 Z`}
            fill={CLASS_COLORS[vote.label === 1 ? 1 : 0]}
            stroke="var(--foreground)"
            strokeWidth={2}
          />
        </PetPlot>

        <ParamSlider
          label="Number of trees"
          value={treeCount}
          min={1}
          max={MAX_TREES}
          step={1}
          onChange={setTreeCount}
          valueText={`${treeCount} trees`}
        />

        <div>
          <p className="text-muted-foreground mb-1.5 text-xs">
            Each square is one tree’s vote for your pet ({query.weight.toFixed(1)} kg, {query.height.toFixed(1)} cm):
          </p>
          <div className="flex flex-wrap gap-1" aria-hidden>
            {treeVotes.map((label, i) => (
              <span
                key={i}
                className="flex size-4 items-center justify-center rounded-[3px] text-[9px] text-white"
                style={{ background: CLASS_COLORS[label === 1 ? 1 : 0] }}
              >
                {label === 1 ? '▲' : '●'}
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <div className="flex items-center gap-2">
            <Checkbox id="random-features" checked={randomFeatures} onCheckedChange={(c) => setRandomFeatures(c === true)} />
            <Label htmlFor="random-features" className="text-sm">
              Random feature at each split
            </Label>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setSeed((s) => s + 1)
              setRerolled(true)
            }}
          >
            Grow a new forest
          </Button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Stat label={`Forest of ${treeCount}: right on unseen pets`} value={`${Math.round(forestOob * 100)}%`} />
          <Stat label="One tree alone: right on unseen pets" value={`${Math.round(singleOob * 100)}%`} />
        </div>

        <Readout>
          {treeCount === 1 ? 'One tree' : `${treeCount} trees`} vote on your pet: <strong>{vote.votes[0]} say cat</strong>,{' '}
          <strong>{vote.votes[1]} say dog</strong>, so the forest says <strong>{PET_CLASSES[vote.label]}</strong>
          {treeCount > 1 ? ` (${Math.round(vote.confidence * 100)}% agree)` : ''}
          {vote.votes[0] === vote.votes[1] ? '. It is a tie; this demo then picks cat' : ''}. Judged only by trees that never saw them, the
          training pets are labeled right {Math.round(forestOob * 100)}% of the time, against {Math.round(singleOob * 100)}% for a
          typical single tree.
        </Readout>

        <figure className="grid gap-2">
          <figcaption className="text-muted-foreground text-xs">
            The first {MINI_COUNT} trees of this forest on their own. Faded pets were left out of that tree’s sample.
          </figcaption>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {forest.slice(0, MINI_COUNT).map((t, i) => (
              <MiniTreeMap key={`${seed}-${randomFeatures}-${i}`} tree={t.tree} counts={t.counts} label={`Tree ${i + 1} decision regions`} />
            ))}
          </div>
        </figure>

        <TryThisList>
          <TryThis done={treeCount >= 40}>Slide from 1 tree to 40 or more. Watch the sharp boxes blend into a smoother map.</TryThis>
          <TryThis done={treeCount >= 10 && dogShare >= 0.4 && dogShare <= 0.6}>
            With 10 or more trees, find a spot where the trees are split almost evenly (40–60% each way).
          </TryThis>
          <TryThis done={rerolled && treeCount >= 30}>
            With 30 or more trees, grow a new forest. Does the map change as much as one tree did?
          </TryThis>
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

