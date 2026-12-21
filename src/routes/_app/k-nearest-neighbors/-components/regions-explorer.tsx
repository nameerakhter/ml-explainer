import { useState } from 'react'

import {
  Legend,
  ParamSlider,
  PetPlot,
  petToPoint,
  Readout,
  RegionGrid,
  SWATCH,
  TryThis,
  TryThisList,
} from '../../-track-supervised'

import { SCALED } from './neighbors-explorer'

import { InteractivePanel } from '@/components/ml-explainer'
import { Button } from '@/components/ui/button'
import { type Pet, PETS } from '@/lib/ml/datasets/pets'
import { knnPredict, trainingAccuracy } from '@/lib/ml/knn'

/** Decision regions for every k. Click to add your own cats and dogs. */
export default function RegionsExplorer() {
  const [k, setK] = useState(1)
  const [added, setAdded] = useState<Pet[]>([])
  const [addLabel, setAddLabel] = useState<0 | 1>(1)

  const pets = [...PETS, ...added]
  const points = pets.map(petToPoint)
  const accuracy = trainingAccuracy(points, k, SCALED)
  const maxK = pets.length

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

  const story =
    k === 1
      ? 'Every animal owns a little patch around itself, so the map is jagged and full of small islands.'
      : k >= maxK
        ? `Every animal votes everywhere, so the whole map says “${majority}”, the most common class.`
        : k <= 5
          ? 'The borders are still bumpy, and lone animals can hold small patches.'
          : 'The borders are smooth. Lone animals in the wrong zone get outvoted.'

  return (
    <InteractivePanel
      title="Decision regions"
      description="Each spot on the map is colored by what kNN would answer there. Click to add your own animals."
    >
      <div className="grid gap-5">
        <Legend
          items={[
            { label: 'Cat region', swatch: SWATCH.area('var(--ml-class-0)') },
            { label: 'Dog region', swatch: SWATCH.area('var(--ml-class-1)') },
            { label: 'Cat', swatch: SWATCH.class0 },
            { label: 'Dog', swatch: SWATCH.class1 },
          ]}
        />
        <PetPlot
          label={`Decision regions of k-nearest neighbors with k = ${k}. ${story}`}
          pets={pets}
          onPick={({ weight, height }) => setAdded((list) => [...list, { weight, height, label: addLabel }])}
          markerProps={(_, index) => ({ highlighted: index >= PETS.length })}
          background={
            <RegionGrid
              columns={56}
              rows={40}
              predict={(weight, height) => knnPredict(points, { x: weight, y: height }, k, SCALED)}
            />
          }
        />

        <ParamSlider
          label="k (how many neighbors vote)"
          value={k}
          min={1}
          max={maxK}
          step={1}
          onChange={setK}
          valueText={`k equals ${k}`}
        />

        <div className="flex flex-wrap items-center gap-2 text-sm">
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

        <Readout>
          k = <strong className="font-mono">{k}</strong>. {story} On the animals it already knows, the model is right{' '}
          <strong className="font-mono">{Math.round(accuracy * 100)}%</strong> of the time
          {k === 1 ? ' (each animal is its own nearest neighbor, so this is always 100%)' : ''}.
          {added.length > 0 ? ` You added ${added.length} ${added.length === 1 ? 'animal' : 'animals'}.` : ''}
        </Readout>

        <TryThisList>
          <TryThis done={k === 1 && islands.length > 0 && islandStillWins}>
            With k = 1, add a dog deep inside the cat zone. A small dog island appears.
          </TryThis>
          <TryThis done={islands.length > 0 && !islandStillWins && k >= 3}>
            Now raise k until your island disappears.
          </TryThis>
          <TryThis done={k === maxK}>Push k all the way to {maxK}. What happens to the map?</TryThis>
        </TryThisList>
      </div>
    </InteractivePanel>
  )
}
