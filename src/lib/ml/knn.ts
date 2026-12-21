/**
 * k-nearest neighbors for 2D points. Pure functions, no React.
 */

export type LabeledPoint2D = { x: number; y: number; label: number }

/** How much one unit of x and of y counts in a distance. Divide by a range to put features on the same scale. */
export type DistanceScale = { x: number; y: number }

export function distance(
  a: { x: number; y: number },
  b: { x: number; y: number },
  scale: DistanceScale = { x: 1, y: 1 },
) {
  const dx = (a.x - b.x) / scale.x
  const dy = (a.y - b.y) / scale.y
  return Math.sqrt(dx * dx + dy * dy)
}

export type Neighbor<P extends LabeledPoint2D> = { point: P; index: number; distance: number }

/** The k training points closest to the query, nearest first. */
export function nearestNeighbors<P extends LabeledPoint2D>(
  points: P[],
  query: { x: number; y: number },
  k: number,
  scale?: DistanceScale,
): Neighbor<P>[] {
  return points
    .map((point, index) => ({ point, index, distance: distance(point, query, scale) }))
    .sort((a, b) => a.distance - b.distance || a.index - b.index)
    .slice(0, Math.max(1, Math.min(k, points.length)))
}

export type KnnVote = {
  /** Votes per class label. */
  votes: Map<number, number>
  /** Winning label. Ties go to the tied class whose nearest member is closest. */
  label: number
  /** Share of the k votes that went to the winner, 0–1. */
  confidence: number
}

export function vote<P extends LabeledPoint2D>(neighbors: Neighbor<P>[]): KnnVote {
  const votes = new Map<number, number>()
  if (neighbors.length === 0) return { votes, label: 0, confidence: 0 }
  for (const neighbor of neighbors) {
    votes.set(neighbor.point.label, (votes.get(neighbor.point.label) ?? 0) + 1)
  }
  const top = Math.max(...votes.values())
  // Neighbors are sorted nearest first, so the first one with a top-count label breaks the tie.
  const winner = neighbors.find((n) => votes.get(n.point.label) === top)?.point.label ?? 0
  return { votes, label: winner, confidence: top / neighbors.length }
}

export function knnPredict<P extends LabeledPoint2D>(
  points: P[],
  query: { x: number; y: number },
  k: number,
  scale?: DistanceScale,
): KnnVote {
  return vote(nearestNeighbors(points, query, k, scale))
}

/** Share of training points the model labels correctly when each point is also in the training set. */
export function trainingAccuracy<P extends LabeledPoint2D>(points: P[], k: number, scale?: DistanceScale) {
  if (points.length === 0) return 0
  const correct = points.filter((p) => knnPredict(points, p, k, scale).label === p.label).length
  return correct / points.length
}
