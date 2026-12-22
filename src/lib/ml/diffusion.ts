/**
 * A tiny, exact diffusion model for 2D points. Pure TypeScript, no React.
 *
 * The "data" is a known distribution: a mixture of small round Gaussians placed along a shape.
 * Because we know it, the best possible noise guess has a closed formula. A real diffusion model
 * trains a neural network to approximate this guess from examples; here nothing is trained.
 */
import { createRandom } from './seeded-random'

export type Point2 = [number, number]

export type ShapeName = 'moons' | 'spiral'
export type ScheduleName = 'linear' | 'cosine'

/** Number of noising steps. Real models often use about 1000. */
export const STEPS = 100
export const BETA_START = 0.001
export const DEFAULT_BETA_END = 0.2
/** Standard deviation of each small Gaussian in the data mixture. */
export const DATA_SPREAD = 0.08

const CENTRE_COUNT = 80

export type Schedule = {
  /** beta[t] for t = 1…STEPS: noise variance added at step t. beta[0] is 0. */
  beta: number[]
  /** alphaBar[t]: product of (1 − beta) up to step t. alphaBar[0] is 1. */
  alphaBar: number[]
}

export function createSchedule(name: ScheduleName, betaEnd = DEFAULT_BETA_END): Schedule {
  const beta = [0]
  const alphaBar = [1]
  // Cosine schedule (Nichol & Dhariwal, 2021).
  const offset = 0.008
  const f = (t: number) => Math.cos((((t / STEPS + offset) / (1 + offset)) * Math.PI) / 2) ** 2

  for (let t = 1; t <= STEPS; t++) {
    const b =
      name === 'linear'
        ? BETA_START + ((betaEnd - BETA_START) * (t - 1)) / (STEPS - 1)
        : Math.min(0.999, 1 - f(t) / f(t - 1))
    beta.push(b)
    alphaBar.push(alphaBar[t - 1] * (1 - b))
  }
  return { beta, alphaBar }
}

/** Centres of the data mixture: points spread along the shape. */
export function shapeCentres(shape: ShapeName): Point2[] {
  return Array.from({ length: CENTRE_COUNT }, (_, i): Point2 => {
    if (shape === 'moons') {
      const half = CENTRE_COUNT / 2
      const angle = (Math.PI * (i % half)) / (half - 1)
      const [x, y] =
        i < half
          ? [Math.cos(angle), Math.sin(angle)]
          : [1 - Math.cos(angle), 0.5 - Math.sin(angle)]
      return [(x - 0.5) * 1.4, (y - 0.25) * 1.4]
    }
    // Square root spacing keeps the dots about evenly spaced along the spiral.
    const along = Math.sqrt(0.04 + 0.96 * (i / (CENTRE_COUNT - 1)))
    const angle = 3.5 * Math.PI * along
    const radius = 2.1 * along
    return [radius * Math.cos(angle), radius * Math.sin(angle)]
  })
}

/** `count` points from the data distribution. */
export function sampleData(centres: Point2[], count: number, seed: number): Point2[] {
  const random = createRandom(seed)
  return Array.from({ length: count }, (_, i): Point2 => {
    const [x, y] = centres[i % centres.length]
    return [x + random.normal(0, DATA_SPREAD), y + random.normal(0, DATA_SPREAD)]
  })
}

/** `count` points of pure noise: a standard Gaussian blob. */
export function sampleNoise(count: number, seed: number): Point2[] {
  const random = createRandom(seed)
  return Array.from({ length: count }, (): Point2 => [random.normal(), random.normal()])
}

/**
 * Forward process, one step at a time: x_t = √(1−β_t) x_{t−1} + √β_t · fresh noise.
 * Returns frames[t][i] for t = 0…STEPS.
 */
export function forwardTrajectory(start: Point2[], schedule: Schedule, seed: number): Point2[][] {
  const random = createRandom(seed)
  const frames = [start]
  for (let t = 1; t <= STEPS; t++) {
    const keep = Math.sqrt(1 - schedule.beta[t])
    const add = Math.sqrt(schedule.beta[t])
    frames.push(
      frames[t - 1].map(
        ([x, y]): Point2 => [
          keep * x + add * random.normal(),
          keep * y + add * random.normal(),
        ],
      ),
    )
  }
  return frames
}

/** Log of the noisy data density at step t (up to a constant). Used to check `predictNoise`. */
export function logDensity(point: Point2, centres: Point2[], alphaBar: number): number {
  const { exponents, variance } = componentExponents(point, centres, alphaBar)
  const max = Math.max(...exponents)
  const sum = exponents.reduce((total, e) => total + Math.exp(e - max), 0)
  return max + Math.log(sum / centres.length) - Math.log(2 * Math.PI * variance)
}

function componentExponents([x, y]: Point2, centres: Point2[], alphaBar: number) {
  const scale = Math.sqrt(alphaBar)
  // Noising shrinks each data Gaussian towards 0 and widens it.
  const variance = alphaBar * DATA_SPREAD ** 2 + (1 - alphaBar)
  const exponents = centres.map(
    ([cx, cy]) => -((x - scale * cx) ** 2 + (y - scale * cy) ** 2) / (2 * variance),
  )
  return { exponents, scale, variance }
}

/**
 * The best possible guess of the noise in a noisy point: the average noise over every way
 * the point could have been made. It equals −√(1−ᾱ) × the gradient of the log density.
 */
export function predictNoise(point: Point2, centres: Point2[], alphaBar: number): Point2 {
  const { exponents, scale, variance } = componentExponents(point, centres, alphaBar)
  const max = Math.max(...exponents)
  let total = 0
  let meanX = 0
  let meanY = 0
  for (let k = 0; k < centres.length; k++) {
    const weight = Math.exp(exponents[k] - max)
    total += weight
    meanX += weight * scale * centres[k][0]
    meanY += weight * scale * centres[k][1]
  }
  const factor = Math.sqrt(1 - alphaBar) / variance
  return [factor * (point[0] - meanX / total), factor * (point[1] - meanY / total)]
}

/** The clean point implied by a noise guess: undo x_t = √ᾱ x_0 + √(1−ᾱ) ε. */
export function predictClean(point: Point2, noise: Point2, alphaBar: number): Point2 {
  const signal = Math.sqrt(alphaBar)
  const spread = Math.sqrt(1 - alphaBar)
  return [(point[0] - spread * noise[0]) / signal, (point[1] - spread * noise[1]) / signal]
}

/**
 * One reverse step, from t to t−1.
 * With `fresh` noise this is DDPM sampling; with `null` it is deterministic DDIM sampling.
 */
export function reverseStep(
  point: Point2,
  t: number,
  centres: Point2[],
  schedule: Schedule,
  fresh: Point2 | null,
): Point2 {
  const alphaBar = schedule.alphaBar[t]
  const previous = schedule.alphaBar[t - 1]
  const noise = predictNoise(point, centres, alphaBar)

  if (!fresh) {
    const clean = predictClean(point, noise, alphaBar)
    const signal = Math.sqrt(previous)
    const spread = Math.sqrt(1 - previous)
    return [signal * clean[0] + spread * noise[0], signal * clean[1] + spread * noise[1]]
  }

  const beta = schedule.beta[t]
  const pull = beta / Math.sqrt(1 - alphaBar)
  const root = Math.sqrt(1 - beta)
  // Zero at t = 1, so the last step adds no noise.
  const sigma = Math.sqrt((beta * (1 - previous)) / (1 - alphaBar))
  return [
    (point[0] - pull * noise[0]) / root + sigma * fresh[0],
    (point[1] - pull * noise[1]) / root + sigma * fresh[1],
  ]
}

/** All reverse frames: frames[k] is the cloud after k steps back (frames[0] is the input noise). */
export function reverseTrajectory(
  start: Point2[],
  centres: Point2[],
  schedule: Schedule,
  seed: number | null,
): Point2[][] {
  const random = seed === null ? null : createRandom(seed)
  const frames = [start]
  for (let t = STEPS; t >= 1; t--) {
    frames.push(
      frames[frames.length - 1].map((point) =>
        reverseStep(
          point,
          t,
          centres,
          schedule,
          random ? [random.normal(), random.normal()] : null,
        ),
      ),
    )
  }
  return frames
}

/** Share of points (0…1) within `radius` of the nearest centre. */
export function shareNearShape(points: Point2[], centres: Point2[], radius: number): number {
  const near = points.filter(([x, y]) =>
    centres.some(([cx, cy]) => (x - cx) ** 2 + (y - cy) ** 2 <= radius ** 2),
  )
  return near.length / points.length
}

/** Development check: the noise formula must match a numeric gradient of the log density. */
export function noiseGradientError(): number {
  const centres = shapeCentres('moons')
  const h = 1e-5
  let worst = 0
  for (const alphaBar of [0.9, 0.5, 0.1]) {
    for (const [x, y] of [[0.4, 0.3], [-1, 0.8], [1.5, -0.5]] as Point2[]) {
      const exact = predictNoise([x, y], centres, alphaBar)
      const dx = (logDensity([x + h, y], centres, alphaBar) - logDensity([x - h, y], centres, alphaBar)) / (2 * h)
      const dy = (logDensity([x, y + h], centres, alphaBar) - logDensity([x, y - h], centres, alphaBar)) / (2 * h)
      const spread = -Math.sqrt(1 - alphaBar)
      worst = Math.max(worst, Math.abs(exact[0] - spread * dx), Math.abs(exact[1] - spread * dy))
    }
  }
  return worst
}
