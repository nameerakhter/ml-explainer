import { pca, project } from '@/lib/ml/pca'
import { makeSongs, nearestNeighbors, neighborsKept, SONG_GROUPS, squaredDistance, summarizeGroups } from '@/lib/ml/tsne'

export const SONGS = makeSongs()
export const NEIGHBORS = 10
export const TRUE_NEIGHBORS = nearestNeighbors(SONGS.data, NEIGHBORS)

const PCA = pca(SONGS.data)
export const PCA_MAP = project(SONGS.data, PCA.mean, PCA.components.slice(0, 2))
export const PCA_SPREAD_KEPT = PCA.explainedRatio[0] + PCA.explainedRatio[1]
export const PCA_NEIGHBORS_KEPT = neighborsKept(TRUE_NEIGHBORS, PCA_MAP)

export const LULLABY = 0
export const JAZZ = 1
export const METAL = 4

/** Distances between group centres and group sizes, in the 10D data or on a map. */
export function geometry(points: readonly (readonly number[])[]) {
  const { centers, radii } = summarizeGroups(points, SONGS.labels, SONG_GROUPS.length)
  const distance = (a: number, b: number) => Math.sqrt(squaredDistance(centers[a], centers[b]))
  const others = [0, 1, 2, 3]
  const pairs = others.flatMap((a) => others.filter((b) => b > a).map((b) => distance(a, b)))
  const mean = (values: number[]) => values.reduce((s, v) => s + v, 0) / values.length
  return {
    /** Jazz size ÷ Lullaby size. */
    sizeRatio: radii[JAZZ] / radii[LULLABY],
    /** How much farther Metal is from the rest than the rest are from each other. */
    metalRatio: mean(others.map((g) => distance(METAL, g))) / mean(pairs),
    nearestToMetal: others.reduce((best, g) => (distance(METAL, g) < distance(METAL, best) ? g : best), 0),
  }
}

export const TRUE_GEOMETRY = geometry(SONGS.data)

export const percent = (share: number) => `${Math.round(share * 100)}%`
