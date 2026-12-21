import { PET_FEATURES, PET_RANGES, PETS } from '@/lib/ml/datasets/pets'
import type { Bounds, ClassSample } from '@/lib/ml/trees'

/** Pets as tree samples: x = [weight, height]. */
export const PET_SAMPLES: ClassSample[] = PETS.map((pet) => ({ x: [pet.weight, pet.height], label: pet.label }))

export const PET_BOUNDS: Bounds = {
  min: [PET_RANGES.weight.min, PET_RANGES.height.min],
  max: [PET_RANGES.weight.max, PET_RANGES.height.max],
}

/** "weight ≤ 6.5 kg" */
export function questionText(feature: number, threshold: number, symbol = '≤') {
  const f = PET_FEATURES[feature]
  return `${f.name} ${symbol} ${threshold.toFixed(1)} ${f.unit}`
}
