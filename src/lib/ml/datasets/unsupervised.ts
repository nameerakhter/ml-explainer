/**
 * Seeded datasets for the unsupervised-learning track.
 * Every dataset is generated once at import time from a fixed seed, so the
 * numbers in the lesson text always match the widgets.
 */
import { createRng, gaussian, type Vec2 } from '../clustering'

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

type Blob = { cx: number; cy: number; sx: number; sy: number; n: number }

function blobs(seed: number, spec: Blob[], min = 0.3, max = 9.7): Vec2[] {
  const rng = createRng(seed)
  return spec.flatMap((blob) =>
    Array.from({ length: blob.n }, () => ({
      x: clamp(blob.cx + gaussian(rng) * blob.sx, min, max),
      y: clamp(blob.cy + gaussian(rng) * blob.sy, min, max),
    })),
  )
}

// ---------------------------------------------------------------------------
// k-means: shop customers
// ---------------------------------------------------------------------------

/**
 * The 4 customer groups hidden in the data. The lesson never shows these
 * labels to the algorithm; they exist only so the text can describe them.
 */
export const CUSTOMER_SEGMENTS = [
  { name: 'Bargain hunters', cx: 2.2, cy: 2.4 },
  { name: 'Regulars', cx: 7.6, cy: 2.9 },
  { name: 'Big-basket shoppers', cx: 2.6, cy: 7.6 },
  { name: 'Superfans', cx: 7.5, cy: 7.7 },
] as const

/**
 * Online-shop customers. x = how often they visit (0–10 score),
 * y = how much they spend per order (0–10 score). Both features are already
 * scaled to the same 0–10 range.
 */
export const CUSTOMERS: Vec2[] = blobs(20261221, [
  { cx: 2.2, cy: 2.4, sx: 0.75, sy: 0.7, n: 24 },
  { cx: 7.6, cy: 2.9, sx: 0.8, sy: 0.75, n: 24 },
  { cx: 2.6, cy: 7.6, sx: 0.7, sy: 0.75, n: 20 },
  { cx: 7.5, cy: 7.7, sx: 0.75, sy: 0.7, n: 18 },
])

/** Hidden true segment of each customer (index into CUSTOMER_SEGMENTS). */
export const CUSTOMER_LABELS: number[] = [
  ...new Array<number>(24).fill(0),
  ...new Array<number>(24).fill(1),
  ...new Array<number>(20).fill(2),
  ...new Array<number>(18).fill(3),
]

/** Starting centroids for the "bad start" presets in the k-means lesson. */
export const KMEANS_START_PRESETS: {
  id: string
  label: string
  centroids: Vec2[]
}[] = [
  {
    id: 'spread',
    label: 'Good start',
    centroids: [
      { x: 3.5, y: 3.5 },
      { x: 6.5, y: 3.5 },
      { x: 3.5, y: 6.5 },
      { x: 6.5, y: 6.5 },
    ],
  },
  {
    id: 'two-in-one',
    label: 'Two seeds in one group',
    centroids: [
      { x: 1.6, y: 2.0 },
      { x: 2.8, y: 2.8 },
      { x: 2.6, y: 7.6 },
      { x: 8.6, y: 5.3 },
    ],
  },
  {
    id: 'corner',
    label: 'All seeds in one corner',
    centroids: [
      { x: 0.6, y: 0.6 },
      { x: 1.2, y: 0.8 },
      { x: 0.8, y: 1.4 },
      { x: 1.6, y: 1.4 },
    ],
  },
]

// ---------------------------------------------------------------------------
// Shapes that are not round blobs
// ---------------------------------------------------------------------------

/** Two interleaving half-moons, scaled into a 0–10 box. */
export function makeMoons(seed: number, n: number, noise: number): Vec2[] {
  const rng = createRng(seed)
  const half = Math.floor(n / 2)
  return Array.from({ length: n }, (_, i) => {
    const upper = i < half
    const t = Math.PI * rng()
    const x = upper ? Math.cos(t) : 1 - Math.cos(t)
    const y = upper ? Math.sin(t) : 0.5 - Math.sin(t)
    // Raw moons span x in [-1, 2], y in [-0.5, 1].
    return {
      x: clamp(1 + ((x + 1) / 3) * 8 + gaussian(rng) * noise, 0.2, 9.8),
      y: clamp(2 + ((y + 0.5) / 1.5) * 6 + gaussian(rng) * noise, 0.2, 9.8),
    }
  })
}

/** An inner disc surrounded by a ring, centered at (5, 5). */
export function makeRings(seed: number, n: number, noise: number): Vec2[] {
  const rng = createRng(seed)
  const inner = Math.floor(n * 0.35)
  return Array.from({ length: n }, (_, i) => {
    const angle = 2 * Math.PI * rng()
    const radius = i < inner ? 1.1 * Math.sqrt(rng()) : 3.6
    return {
      x: clamp(5 + radius * Math.cos(angle) + gaussian(rng) * noise, 0.2, 9.8),
      y: clamp(5 + radius * Math.sin(angle) + gaussian(rng) * noise, 0.2, 9.8),
    }
  })
}

/** Uniform background points ("noise") in the 0–10 box. */
export function makeScatter(seed: number, n: number): Vec2[] {
  const rng = createRng(seed)
  return Array.from({ length: n }, () => ({
    x: 0.3 + rng() * 9.4,
    y: 0.3 + rng() * 9.4,
  }))
}

/** Festival GPS pings: crowds along two curved paths, plus stray pings. */
export const FESTIVAL_PATHS: Vec2[] = [
  ...makeMoons(7, 160, 0.28),
  ...makeScatter(8, 14),
]

/** Festival GPS pings: a crowd at a round stage and a ring around it. */
export const FESTIVAL_STAGE: Vec2[] = [
  ...makeRings(11, 170, 0.22),
  ...makeScatter(12, 14),
]

/** Festival GPS pings: three blob-shaped crowds with different densities. */
export const FESTIVAL_CROWDS: Vec2[] = [
  ...blobs(21, [
    { cx: 2.5, cy: 7.2, sx: 0.55, sy: 0.55, n: 55 },
    { cx: 7.3, cy: 7.0, sx: 0.8, sy: 0.7, n: 50 },
    { cx: 5.0, cy: 2.6, sx: 1.1, sy: 0.7, n: 50 },
  ]),
  ...makeScatter(22, 14),
]

/** Moons used in the k-means lesson to show where k-means fails. */
export const KMEANS_MOONS: Vec2[] = makeMoons(5, 120, 0.25)
/** True moon of each KMEANS_MOONS point (first half = upper moon). */
export const KMEANS_MOONS_LABELS: number[] = KMEANS_MOONS.map((_, i) =>
  i < 60 ? 0 : 1,
)

// ---------------------------------------------------------------------------
// Hierarchical clustering: food stalls on a festival map
// ---------------------------------------------------------------------------

/** 14 food stalls. Small on purpose: every merge is visible. */
export const FOOD_STALLS: (Vec2 & { name: string })[] = [
  { name: 'Tacos', x: 1.4, y: 7.9 },
  { name: 'Curry', x: 2.2, y: 8.6 },
  { name: 'Ramen', x: 2.6, y: 7.4 },
  { name: 'Pizza', x: 1.7, y: 6.6 },
  { name: 'Waffles', x: 7.2, y: 8.4 },
  { name: 'Crêpes', x: 8.1, y: 8.9 },
  { name: 'Gelato', x: 7.9, y: 7.6 },
  { name: 'Lemonade', x: 5.4, y: 5.4 },
  { name: 'Burgers', x: 3.6, y: 2.2 },
  { name: 'Hot dogs', x: 4.4, y: 1.6 },
  { name: 'Fries', x: 4.7, y: 2.7 },
  { name: 'Falafel', x: 7.6, y: 2.4 },
  { name: 'Kebab', x: 8.5, y: 1.9 },
  { name: 'Dumplings', x: 8.2, y: 3.2 },
]

// ---------------------------------------------------------------------------
// PCA: body measurements
// ---------------------------------------------------------------------------

export type Person = { height: number; armSpan: number; shoe: number }

/**
 * 60 adults. Height and arm span in cm, shoe size in EU sizes.
 * Arm span tracks height closely (it does in real people, roughly 1:1);
 * shoe size grows with height too, with more scatter.
 */
export const PEOPLE: Person[] = (() => {
  const rng = createRng(1234)
  return Array.from({ length: 60 }, () => {
    const height = 171 + gaussian(rng) * 9
    const armSpan = height + 1 + gaussian(rng) * 3.2
    const shoe = 42 + 0.22 * (height - 171) + gaussian(rng) * 1.1
    return {
      height: Math.round(height * 10) / 10,
      armSpan: Math.round(armSpan * 10) / 10,
      shoe: Math.round(shoe * 2) / 2,
    }
  })
})()
