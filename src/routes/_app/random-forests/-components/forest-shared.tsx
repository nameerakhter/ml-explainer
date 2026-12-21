import { PET_COLORS, PetRegions } from '../../-supervised-shared/pet-scatter'

import { DataPoint, Plot } from '@/components/viz'
import { PET_FEATURES, PET_RANGES, PETS } from '@/lib/ml/datasets/pets'
import type { ClassNode, ClassSample } from '@/lib/ml/trees'
import { predictClass } from '@/lib/ml/trees'

export const PET_SAMPLES: ClassSample[] = PETS.map((pet) => ({ x: [pet.weight, pet.height], label: pet.label }))

export function rootQuestion(tree: ClassNode) {
  if (!tree.split) return 'no question (one leaf)'
  const f = PET_FEATURES[tree.split.feature]
  return `${f.name} ≤ ${tree.split.threshold.toFixed(1)} ${f.unit}?`
}

type MiniTreeMapProps = {
  tree: ClassNode
  counts?: number[]
  label: string
}

/** Small decision-region map of one tree, without axes. Pets left out of its sample are faded. */
export function MiniTreeMap({ tree, counts, label }: MiniTreeMapProps) {
  return (
    <Plot
      label={label}
      xDomain={[PET_RANGES.weight.min, PET_RANGES.weight.max]}
      yDomain={[PET_RANGES.height.min, PET_RANGES.height.max]}
      axes={false}
      grid={false}
      aspectRatio={1.4}
      minHeight={100}
      className="overflow-hidden rounded-md border border-border"
    >
      <PetRegions resolution={32} predict={(w, h) => predictClass(tree, [w, h])} />
      {PETS.map((pet, i) => (
        <DataPoint
          key={i}
          x={pet.weight}
          y={pet.height}
          color={PET_COLORS[pet.label === 1 ? 1 : 0]}
          shape={pet.label === 1 ? 'triangle' : 'circle'}
          radius={3.5}
          opacity={counts && counts[i] === 0 ? 0.3 : 1}
        />
      ))}
    </Plot>
  )
}
