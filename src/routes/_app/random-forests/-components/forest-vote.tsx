import { useMemo, useState } from 'react'

import { PET_COLORS, PetRegions, PetScatter } from '../../-supervised-shared/pet-scatter'

import { MiniTreeMap, PET_SAMPLES } from './forest-shared'

import { Playground, Readout, Stat, TryThis, Value } from '@/components/lesson'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { ParamSlider } from '@/components/viz'
import { PET_CLASSES, PET_RANGES, PETS } from '@/lib/ml/datasets/pets'
import { buildForest, forestVote, outOfBagAccuracy, singleTreeOutOfBagAccuracy } from '@/lib/ml/forest'
import { predictClass } from '@/lib/ml/trees'

const MAX_TREES = 50
const MINI_COUNT = 6

/** A forest votes. Slide the number of trees and click the map to ask about one pet. */
export default function ForestVote() {
  const [treeCount, setTreeCount] = useState(1)
  const [seed, setSeed] = useState(10)
  const [randomFeatures, setRandomFeatures] = useState(true)
  const [query, setQuery] = useState({ weight: 6.4, height: 27 })
  const [rerolled, setRerolled] = useState(false)
  // The even-split goal only counts after the reader has moved the pet.
  const [moved, setMoved] = useState(false)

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

  const move = (dWeight: number, dHeight: number) => {
    setMoved(true)
    setQuery((q) => ({
      weight: Math.min(PET_RANGES.weight.max, Math.max(PET_RANGES.weight.min, q.weight + dWeight)),
      height: Math.min(PET_RANGES.height.max, Math.max(PET_RANGES.height.min, q.height + dHeight)),
    }))
  }

  return (
    <Playground
      title="Let the forest vote"
      description="Every tree was grown on its own bootstrap sample. Click the map to place a pet and see how the trees vote."
      legend={[
        { label: 'Most trees say cat', color: 'var(--viz-class-a)', shape: 'area' },
        { label: 'Most trees say dog', color: 'var(--viz-class-b)', shape: 'area' },
        { label: 'Pale = close vote', color: 'var(--muted-foreground)', shape: 'area' },
        { label: 'Your pet', color: 'var(--foreground)', shape: 'diamond' },
      ]}
      onReset={() => {
        setTreeCount(1)
        setSeed(10)
        setMoved(false)
        setRandomFeatures(true)
        setQuery({ weight: 6.4, height: 27 })
        setRerolled(false)
      }}
      readout={
        <Readout>
          <p>
            {treeCount === 1 ? 'One tree' : `${treeCount} trees`} vote on your pet: <strong>{vote.votes[0]} say cat</strong>,{' '}
            <strong>{vote.votes[1]} say dog</strong>, so the forest says <strong>{PET_CLASSES[vote.label]}</strong>
            {treeCount > 1 ? ` (${Math.round(vote.confidence * 100)}% agree)` : ''}
            {vote.votes[0] === vote.votes[1] ? '. It is a tie; this demo then picks cat' : ''}. Judged only by trees that
            never saw them, the training pets are labeled right <Value>{Math.round(forestOob * 100)}%</Value> of the time,
            against <Value>{Math.round(singleOob * 100)}%</Value> for a typical single tree.
          </p>
        </Readout>
      }
      controls={
        <>
          <ParamSlider
            label="Number of trees"
            description="More trees means more votes to average out each tree's odd mistakes."
            value={treeCount}
            min={1}
            max={MAX_TREES}
            step={1}
            onChange={setTreeCount}
            valueText={(v) => `${v} ${v === 1 ? 'tree' : 'trees'}`}
          />
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 self-end">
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
        </>
      }
      footer={
        <>
          <TryThis done={treeCount >= 40}>Slide from 1 tree to 40 or more. Watch the sharp boxes blend into a smoother map.</TryThis>
          <TryThis done={moved && treeCount >= 10 && dogShare >= 0.4 && dogShare <= 0.6}>
            With 10 or more trees, find a spot where the trees are split almost evenly (40–60% each way).
          </TryThis>
          <TryThis done={rerolled && treeCount >= 30}>
            With 30 or more trees, grow a new forest. Does the map change as much as one tree did?
          </TryThis>
        </>
      }
    >
      <div className="flex min-w-0 flex-col gap-5">
        <PetScatter
          label={`Forest of ${treeCount} trees. At ${query.weight.toFixed(1)} kg and ${query.height.toFixed(1)} cm, ${vote.votes[0]} trees say cat and ${vote.votes[1]} say dog. Click to move your pet, or use arrow keys.`}
          pets={PETS}
          onPick={(point) => {
            setQuery(point)
            setMoved(true)
          }}
          onKeyDown={(event) => {
            const step = event.shiftKey ? 2 : 0.5
            const moves: Record<string, [number, number]> = {
              ArrowLeft: [-step, 0],
              ArrowRight: [step, 0],
              ArrowUp: [0, step],
              ArrowDown: [0, -step],
            }
            const delta = moves[event.key]
            if (delta) {
              event.preventDefault()
              move(...delta)
            }
          }}
          background={() => <PetRegions predict={(w, h) => forestVote(trees, [w, h], 2)} />}
        >
          {(plot) => (
            <path
              aria-hidden="true"
              pointerEvents="none"
              d={`M${plot.x(query.weight)},${plot.y(query.height) - 10} l10,10 l-10,10 l-10,-10 Z`}
              fill={PET_COLORS[vote.label === 1 ? 1 : 0]}
              stroke="var(--foreground)"
              strokeWidth={2}
            />
          )}
        </PetScatter>

        <div>
          <p className="mb-1.5 text-xs text-muted-foreground">
            Each square is one tree’s vote for your pet ({query.weight.toFixed(1)} kg, {query.height.toFixed(1)} cm):
          </p>
          <div className="flex flex-wrap gap-1" aria-hidden="true">
            {treeVotes.map((label, i) => (
              <span
                key={i}
                className="flex size-4 items-center justify-center rounded-[3px] text-[9px] text-white"
                style={{ background: PET_COLORS[label === 1 ? 1 : 0] }}
              >
                {label === 1 ? '▲' : '●'}
              </span>
            ))}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Stat label={`Forest of ${treeCount}: right on unseen pets`} value={`${Math.round(forestOob * 100)}%`} />
          <Stat label="One tree alone: right on unseen pets" value={`${Math.round(singleOob * 100)}%`} />
        </div>

        <figure className="grid gap-2">
          <figcaption className="text-xs text-muted-foreground">
            The first {MINI_COUNT} trees of this forest on their own. Faded pets were left out of that tree’s sample.
          </figcaption>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {forest.slice(0, MINI_COUNT).map((t, i) => (
              <MiniTreeMap key={`${seed}-${randomFeatures}-${i}`} tree={t.tree} counts={t.counts} label={`Tree ${i + 1} decision regions`} />
            ))}
          </div>
        </figure>
      </div>
    </Playground>
  )
}
