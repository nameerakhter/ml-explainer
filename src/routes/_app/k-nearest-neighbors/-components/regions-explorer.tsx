import { useState } from 'react'

import { PET_LEGEND, PetRegions, PetScatter, petToPoint } from '../../-supervised-shared/pet-scatter'

import { SCALED } from './neighbors-explorer'

import { Playground, Readout, TryThis, Value } from '@/components/lesson'
import { Button } from '@/components/ui/button'
import { ParamSlider } from '@/components/viz'
import { type Pet, PET_RANGES, PETS } from '@/lib/ml/datasets/pets'
import { knnPredict, trainingAccuracy } from '@/lib/ml/knn'

/** Decision regions for every k. Click to add your own cats and dogs. */
export default function RegionsExplorer() {
  const [kSetting, setK] = useState(1)
  const [added, setAdded] = useState<Pet[]>([])
  const [addLabel, setAddLabel] = useState<0 | 1>(1)
  // Keyboard cursor: arrows move it, Enter or Space adds an animal there.
  const [cursor, setCursor] = useState<{ weight: number; height: number } | null>(null)

  const pets = [...PETS, ...added]
  const points = pets.map(petToPoint)
  const maxK = pets.length
  // Undo can shrink the data below the chosen k, so clamp it here.
  const k = Math.min(kSetting, maxK)
  const accuracy = trainingAccuracy(points, k, SCALED)

  const addPet = (spot: { weight: number; height: number }) =>
    setAdded((list) => [...list, { ...spot, label: addLabel }])

  const moveCursor = (dWeight: number, dHeight: number) =>
    setCursor((c) => {
      const from = c ?? {
        weight: (PET_RANGES.weight.min + PET_RANGES.weight.max) / 2,
        height: (PET_RANGES.height.min + PET_RANGES.height.max) / 2,
      }
      return {
        weight: Math.min(PET_RANGES.weight.max, Math.max(PET_RANGES.weight.min, from.weight + dWeight)),
        height: Math.min(PET_RANGES.height.max, Math.max(PET_RANGES.height.min, from.height + dHeight)),
      }
    })

  // An "island": an added pet whose label differs from what its neighbors (without it) say at k = 5.
  const islands = added.filter((pet) => {
    const others = pets.filter((p) => p !== pet).map(petToPoint)
    return knnPredict(others, petToPoint(pet), 5, SCALED).label !== pet.label
  })
  const islandStillWins = islands.some(
    (pet) => knnPredict(points, petToPoint(pet), k, SCALED).label === pet.label,
  )

  const counts = [pets.filter((p) => p.label === 0).length, pets.filter((p) => p.label === 1).length]
  const majority = counts[1] > counts[0] ? 'dog' : 'cat'
  const allVote =
    counts[0] === counts[1]
      ? 'Every animal votes everywhere, and cats and dogs tie. A tie goes to the class of the single nearest animal, so the map looks like k = 1.'
      : `Every animal votes everywhere, so the whole map says “${majority}”, the most common class.`

  const story =
    k === 1
      ? 'Every animal owns a little patch around itself, so the map is jagged and full of small islands.'
      : k >= maxK
        ? allVote
        : k <= 5
          ? 'The borders are still bumpy, and lone animals can hold small patches.'
          : 'The borders are smooth. Lone animals in the wrong zone get outvoted.'

  return (
    <Playground
      title="Decision regions"
      description="Each spot on the map is colored by what kNN would answer there. Click to add your own animals."
      legend={[
        { label: 'Cat region', color: 'var(--viz-class-a)', shape: 'area' },
        { label: 'Dog region', color: 'var(--viz-class-b)', shape: 'area' },
        ...PET_LEGEND,
      ]}
      onReset={() => {
        setK(1)
        setAdded([])
        setCursor(null)
      }}
      readout={
        <Readout>
          <p>
            k = <Value>{k}</Value>. {story} On the animals it already knows, the model is right{' '}
            <Value>{Math.round(accuracy * 100)}%</Value> of the time
            {k === 1 ? ' (each animal is its own nearest neighbor, so this is always 100%)' : ''}.
            {added.length > 0 ? ` You added ${added.length} ${added.length === 1 ? 'animal' : 'animals'}.` : ''}
          </p>
        </Readout>
      }
      controls={
        <>
          <ParamSlider
            label="k (how many neighbors vote)"
            description="Small k gives jagged borders. Large k gives smooth ones."
            value={k}
            min={1}
            max={maxK}
            step={1}
            onChange={setK}
            valueText={(v) => `k equals ${v}`}
          />
          <div className="flex flex-wrap items-center gap-2 self-end text-sm">
            <span className="text-muted-foreground">A click adds a:</span>
            <Button size="sm" variant={addLabel === 0 ? 'default' : 'outline'} aria-pressed={addLabel === 0} onClick={() => setAddLabel(0)}>
              ● Cat
            </Button>
            <Button size="sm" variant={addLabel === 1 ? 'default' : 'outline'} aria-pressed={addLabel === 1} onClick={() => setAddLabel(1)}>
              ▲ Dog
            </Button>
            <Button size="sm" variant="ghost" disabled={added.length === 0} onClick={() => setAdded((list) => list.slice(0, -1))}>
              Undo
            </Button>
            <Button size="sm" variant="ghost" disabled={added.length === 0} onClick={() => setAdded([])}>
              Remove my animals
            </Button>
          </div>
        </>
      }
      footer={
        <>
          <TryThis done={k === 1 && islands.length > 0 && islandStillWins}>
            With k = 1, add a dog deep inside the cat zone. A small dog island appears.
          </TryThis>
          <TryThis done={islands.length > 0 && !islandStillWins && k >= 3}>
            Now raise k until your island disappears.
          </TryThis>
          <TryThis done={k === maxK}>Push k all the way to {maxK}. What happens to the map?</TryThis>
        </>
      }
    >
      <PetScatter
        label={`Decision regions of k-nearest neighbors with k = ${k}. ${story} Click to add a ${addLabel === 1 ? 'dog' : 'cat'}. Or use arrow keys to move a cursor and Enter to add one there.${cursor ? ` Cursor at ${cursor.weight.toFixed(1)} kg and ${cursor.height.toFixed(1)} cm.` : ''}`}
        pets={pets}
        onPick={addPet}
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
            moveCursor(...delta)
          } else if ((event.key === 'Enter' || event.key === ' ') && cursor) {
            event.preventDefault()
            addPet(cursor)
          }
        }}
        onBlur={() => setCursor(null)}
        markerProps={(_, index) => ({ highlighted: index >= PETS.length })}
        background={() => (
          <PetRegions predict={(weight, height) => knnPredict(points, { x: weight, y: height }, k, SCALED)} />
        )}
      >
        {(plot) =>
          cursor ? (
            <g aria-hidden="true" pointerEvents="none" stroke="var(--foreground)" strokeWidth={1.5}>
              <circle cx={plot.x(cursor.weight)} cy={plot.y(cursor.height)} r={9} fill="none" />
              <line x1={plot.x(cursor.weight) - 14} x2={plot.x(cursor.weight) + 14} y1={plot.y(cursor.height)} y2={plot.y(cursor.height)} />
              <line x1={plot.x(cursor.weight)} x2={plot.x(cursor.weight)} y1={plot.y(cursor.height) - 14} y2={plot.y(cursor.height) + 14} />
            </g>
          ) : null
        }
      </PetScatter>
    </Playground>
  )
}
