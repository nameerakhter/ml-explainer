/**
 * The optimizer race: four optimizers start from the same point on one 2D loss surface.
 * Pure logic, no React. The component holds a `Race` in mutable state and calls `stepRace`.
 */

import { LOSS_SURFACES, type LossSurface, type SurfaceId } from './loss-surfaces'
import { createOptimizer, optimizerStep, type OptimizerName, type OptimizerState } from './optimizers'
import { createRng, gaussian, type Rng } from './random'

export const RACE_OPTIMIZERS: OptimizerName[] = ['sgd', 'momentum', 'rmsprop', 'adam']

/** The race stops by itself after this many steps. */
export const MAX_RACE_STEPS = 600

/** Size of the fake mini-batch noise added to each gradient component. */
export const NOISE_SIZE = 0.3

/** A racer counts as blown up past this loss or distance. */
const DIVERGED_LOSS = 1e4
const DIVERGED_DISTANCE = 100

/** "Stuck" and "arrived" thresholds, in the surface's own units. */
const ARRIVED_DISTANCE = 0.25
const STUCK_WINDOW = 50
/** Net distance over the window below which a racer that is not at the minimum counts as stuck. */
const STUCK_MOVE = 0.15

export type RacerStatus = 'moving' | 'arrived' | 'stuck' | 'diverged'

export type Racer = {
  name: OptimizerName
  pos: Float64Array
  optimizer: OptimizerState
  /** Positions after each step, including the start. */
  trail: [number, number][]
  /** Loss after each step, including the start. */
  losses: number[]
  diverged: boolean
}

export type Race = {
  surface: LossSurface
  lrScale: number
  noisy: boolean
  rng: Rng
  step: number
  racers: Racer[]
}

export function lrFor(surface: LossSurface, name: OptimizerName, lrScale: number) {
  return surface.suggestedLr[name] * lrScale
}

export function createRace(surfaceId: SurfaceId, lrScale: number, noisy: boolean, seed = 7): Race {
  const surface = LOSS_SURFACES[surfaceId]
  const racers = RACE_OPTIMIZERS.map((name): Racer => {
    const pos = Float64Array.from(surface.start)
    return {
      name,
      pos,
      optimizer: createOptimizer({ name, lr: lrFor(surface, name, lrScale) }, 2),
      trail: [[pos[0], pos[1]]],
      losses: [surface.loss(pos[0], pos[1])],
      diverged: false,
    }
  })
  return { surface, lrScale, noisy, rng: createRng(seed), step: 0, racers }
}

/** Change the shared learning-rate multiplier. It applies from the next step on. */
export function setRaceLrScale(race: Race, lrScale: number) {
  race.lrScale = lrScale
  for (const racer of race.racers) {
    racer.optimizer.config = { ...racer.optimizer.config, lr: lrFor(race.surface, racer.name, lrScale) }
  }
}

/** Advance every racer by one step. All racers see the same noise draw. */
export function stepRace(race: Race) {
  const { surface } = race
  const noise: [number, number] = race.noisy
    ? [NOISE_SIZE * gaussian(race.rng), NOISE_SIZE * gaussian(race.rng)]
    : [0, 0]
  race.step++
  for (const racer of race.racers) {
    if (racer.diverged) {
      racer.trail.push(racer.trail[racer.trail.length - 1])
      racer.losses.push(racer.losses[racer.losses.length - 1])
      continue
    }
    const [gx, gy] = surface.grad(racer.pos[0], racer.pos[1])
    optimizerStep(racer.optimizer, racer.pos, [gx + noise[0], gy + noise[1]])
    const loss = surface.loss(racer.pos[0], racer.pos[1])
    const far = Math.abs(racer.pos[0]) > DIVERGED_DISTANCE || Math.abs(racer.pos[1]) > DIVERGED_DISTANCE
    if (!Number.isFinite(loss) || loss > DIVERGED_LOSS || far) {
      racer.diverged = true
      racer.trail.push(racer.trail[racer.trail.length - 1])
      racer.losses.push(DIVERGED_LOSS)
    } else {
      racer.trail.push([racer.pos[0], racer.pos[1]])
      racer.losses.push(loss)
    }
  }
}

export function distanceToMinimum(race: Race, racer: Racer) {
  const [mx, my] = race.surface.minimum
  const [x, y] = racer.trail[racer.trail.length - 1]
  return Math.hypot(x - mx, y - my)
}

/** Straight-line distance between where a racer is now and where it was `window` steps ago. */
function recentDisplacement(racer: Racer, window: number) {
  const { trail } = racer
  const now = trail[trail.length - 1]
  const before = trail[Math.max(0, trail.length - 1 - window)]
  return Math.hypot(now[0] - before[0], now[1] - before[1])
}

export function racerStatus(race: Race, racer: Racer): RacerStatus {
  if (racer.diverged) return 'diverged'
  if (distanceToMinimum(race, racer) < ARRIVED_DISTANCE) return 'arrived'
  if (racer.trail.length > STUCK_WINDOW && recentDisplacement(racer, STUCK_WINDOW) < STUCK_MOVE) return 'stuck'
  return 'moving'
}

/** Loss above the best possible loss on this surface, never below `floor` (so it can be drawn on a log axis). */
export function excessLoss(surface: LossSurface, loss: number, floor = 1e-4) {
  return Math.max(floor, loss - surface.loss(surface.minimum[0], surface.minimum[1]))
}

/** First step at which a racer got within reach of the minimum, or null if it never did. */
export function arrivalStep(race: Race, racer: Racer) {
  const [mx, my] = race.surface.minimum
  const index = racer.trail.findIndex(([x, y]) => Math.hypot(x - mx, y - my) < ARRIVED_DISTANCE)
  return index === -1 ? null : index
}

/**
 * How many times a racer crossed the valley floor (y = 0) while still clearly off it.
 * A large count means the racer is zigzagging between the valley walls.
 */
export function zigzagCount(racer: Racer, minHeight = 0.05) {
  let count = 0
  let previous = 0
  for (const [, y] of racer.trail) {
    if (Math.abs(y) < minHeight) continue
    const side = Math.sign(y)
    if (previous !== 0 && side !== previous) count++
    previous = side
  }
  return count
}

/** True when no racer in `names` still moves: nothing left to watch. */
export function raceFinished(race: Race, names: ReadonlySet<OptimizerName>) {
  if (race.step >= MAX_RACE_STEPS) return true
  if (race.noisy) return false
  return race.racers.filter((r) => names.has(r.name)).every((r) => racerStatus(race, r) !== 'moving')
}

/** Run a whole race without a screen (used by the dev check and tests). */
export function runRace(surfaceId: SurfaceId, steps: number, lrScale = 1, noisy = false) {
  const race = createRace(surfaceId, lrScale, noisy)
  for (let k = 0; k < steps; k++) stepRace(race)
  return race
}

/**
 * Deterministic sanity check for the dev console. Returns 0 when everything holds, 1 otherwise:
 * every optimizer lowers the loss on the valley within 100 steps, and on the pothole SGD gets
 * stuck while momentum reaches the minimum.
 */
export function raceSanityError() {
  const valley = runRace('valley', 100)
  const lowered = valley.racers.every((r) => !r.diverged && r.losses[r.losses.length - 1] < r.losses[0] * 0.1)
  const pothole = runRace('pothole', 300)
  const byName = (name: OptimizerName) => pothole.racers.find((r) => r.name === name)!
  const holds =
    racerStatus(pothole, byName('sgd')) === 'stuck' && racerStatus(pothole, byName('momentum')) === 'arrived'
  return lowered && holds ? 0 : 1
}
