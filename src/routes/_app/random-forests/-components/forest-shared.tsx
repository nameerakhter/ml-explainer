import { ClassMarker, petX, petY, RegionGrid } from '../../-track-supervised'

import { PET_FEATURES, PETS } from '@/lib/ml/datasets/pets'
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
  const [left, right] = petX.range()
  const [bottom, top] = petY.range()
  return (
    <svg viewBox={`${left} ${top} ${right - left} ${bottom - top}`} className="border-border h-auto w-full rounded-md border" role="img" aria-label={label}>
      <RegionGrid columns={32} rows={22} predict={(w, h) => predictClass(tree, [w, h])} />
      {PETS.map((pet, i) => (
        <ClassMarker key={i} cx={petX(pet.weight)} cy={petY(pet.height)} label={pet.label} r={7} faded={counts ? counts[i] === 0 : false} />
      ))}
    </svg>
  )
}
