/** A labeled 2D point. `label` is 0 or 1. */
export type LabeledPoint = { x: number; y: number; label: 0 | 1 }

export function toInputs(points: LabeledPoint[]): [number, number][] {
  return points.map((p) => [p.x, p.y])
}

export function toTargets(points: LabeledPoint[]): number[] {
  return points.map((p) => p.label)
}
