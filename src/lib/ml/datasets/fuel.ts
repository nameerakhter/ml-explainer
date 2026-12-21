import type { XYPoint } from '../polynomial'

/**
 * Running example for polynomial regression and gradient boosting:
 * fuel use of one small car on flat road at a steady speed.
 * x = speed in km/h, y = fuel use in litres per 100 km.
 *
 * Hand-made from the shape 2.5 + 120/v + 0.0004·v² plus small fixed noise. The shape is
 * realistic (engine losses dominate at low speed, air drag at high speed), the exact numbers
 * are invented for teaching.
 */
function trueFuel(speed: number) {
  return 2.5 + 120 / speed + 0.0004 * speed * speed
}

const TRAIN_SPEEDS = [20, 28, 36, 45, 52, 62, 71, 80, 91, 100, 112, 126]
const TRAIN_NOISE = [0.3, -0.35, 0.25, -0.2, 0.35, -0.3, 0.15, 0.3, -0.35, 0.2, -0.3, 0.25]

const TEST_SPEEDS = [23, 35, 47, 58, 70, 88, 103, 117, 125]
const TEST_NOISE = [-0.2, 0.25, -0.1, 0.2, -0.25, 0.15, -0.2, 0.3, -0.15]

const round = (value: number) => Math.round(value * 100) / 100

export const FUEL_TRAIN: XYPoint[] = TRAIN_SPEEDS.map((speed, i) => ({
  x: speed,
  y: round(trueFuel(speed) + TRAIN_NOISE[i]),
}))

/** New trips the model never sees while fitting. Used to show that a lower training error is not always better. */
export const FUEL_TEST: XYPoint[] = TEST_SPEEDS.map((speed, i) => ({
  x: speed,
  y: round(trueFuel(speed) + TEST_NOISE[i]),
}))

export const FUEL_SPEED_RANGE = { min: 15, max: 135 }
export const FUEL_USE_RANGE = { min: 4, max: 12 }
