/**
 * Small 2D "loss landscapes" for the optimizer race.
 * Each surface has a closed-form loss and gradient (checked against finite differences in dev).
 */

export type SurfaceId = 'valley' | 'banana' | 'pothole'

export type LossSurface = {
  id: SurfaceId
  label: string
  /** One sentence for the reader. */
  description: string
  loss: (x: number, y: number) => number
  grad: (x: number, y: number) => [number, number]
  xDomain: [number, number]
  yDomain: [number, number]
  start: [number, number]
  /** Where the global minimum is (for drawing a marker). */
  minimum: [number, number]
  /** A learning rate per optimizer that works reasonably on this surface. */
  suggestedLr: { sgd: number; momentum: number; rmsprop: number; adam: number }
}

const valley: LossSurface = {
  id: 'valley',
  label: 'Long narrow valley',
  description: 'Steep walls left-right of the valley floor (y), a gentle slope along it (x).',
  loss: (x, y) => 0.05 * x * x + 2 * y * y,
  grad: (x, y) => [0.1 * x, 4 * y],
  xDomain: [-5.5, 1.5],
  yDomain: [-2, 2],
  start: [-5, 1.6],
  minimum: [0, 0],
  suggestedLr: { sgd: 0.45, momentum: 0.05, rmsprop: 0.08, adam: 0.15 },
}

/** Rosenbrock with a softer wall (10 instead of the usual 100), so it fits on screen. */
const banana: LossSurface = {
  id: 'banana',
  label: 'Curved banana valley',
  description: 'A curved valley floor: easy to find, slow to follow to the minimum at (1, 1).',
  loss: (x, y) => (1 - x) ** 2 + 10 * (y - x * x) ** 2,
  grad: (x, y) => [-2 * (1 - x) - 40 * x * (y - x * x), 20 * (y - x * x)],
  xDomain: [-2, 2],
  yDomain: [-1, 3],
  start: [-1.6, 2.6],
  minimum: [1, 1],
  suggestedLr: { sgd: 0.015, momentum: 0.004, rmsprop: 0.03, adam: 0.08 },
}

const POTHOLE_DEPTH = 0.9
const POTHOLE_WIDTH = 0.35
const POTHOLE: [number, number] = [-1.4, 0.2]

/** A wide bowl with a small dip (a local minimum) on the way down. */
const pothole: LossSurface = {
  id: 'pothole',
  label: 'Bowl with a pothole',
  description: 'A small dip sits between the start and the real minimum. Can the ball roll past it?',
  loss: (x, y) => {
    const dx = x - POTHOLE[0]
    const dy = y - POTHOLE[1]
    return 0.12 * ((x - 2.5) ** 2 + 2 * y * y) - POTHOLE_DEPTH * Math.exp(-(dx * dx + dy * dy) / POTHOLE_WIDTH)
  },
  grad: (x, y) => {
    const dx = x - POTHOLE[0]
    const dy = y - POTHOLE[1]
    const bump = POTHOLE_DEPTH * Math.exp(-(dx * dx + dy * dy) / POTHOLE_WIDTH) * (2 / POTHOLE_WIDTH)
    return [0.24 * (x - 2.5) + bump * dx, 0.48 * y + bump * dy]
  },
  xDomain: [-4, 3.5],
  yDomain: [-2, 2],
  start: [-3.6, 0.9],
  minimum: [2.5, 0],
  suggestedLr: { sgd: 0.3, momentum: 0.12, rmsprop: 0.06, adam: 0.1 },
}

export const LOSS_SURFACES: Record<SurfaceId, LossSurface> = { valley, banana, pothole }

/** Largest relative error between `grad` and finite differences at a few sample points. */
export function surfaceGradientError(surface: LossSurface, samples = 25) {
  const h = 1e-5
  let worst = 0
  for (let k = 0; k < samples; k++) {
    const x = surface.xDomain[0] + ((k * 0.37) % 1) * (surface.xDomain[1] - surface.xDomain[0])
    const y = surface.yDomain[0] + ((k * 0.61) % 1) * (surface.yDomain[1] - surface.yDomain[0])
    const [gx, gy] = surface.grad(x, y)
    const nx = (surface.loss(x + h, y) - surface.loss(x - h, y)) / (2 * h)
    const ny = (surface.loss(x, y + h) - surface.loss(x, y - h)) / (2 * h)
    worst = Math.max(
      worst,
      Math.abs(gx - nx) / Math.max(1e-6, Math.abs(gx) + Math.abs(nx)),
      Math.abs(gy - ny) / Math.max(1e-6, Math.abs(gy) + Math.abs(ny)),
    )
  }
  return worst
}
