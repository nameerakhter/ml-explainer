import { createRng, gaussian } from '../random'

/**
 * Activation-functions running example: daily ice-cream sales (hundreds of cones) vs temperature (°C).
 * Sales rise with heat, then drop on scorching days when people stay indoors. Made-up but plausible.
 */
export type SalesPoint = { temperature: number; sales: number }

function trueSales(temperature: number) {
  return 1 + 7 * Math.exp(-(((temperature - 30) / 8) ** 2))
}

function makeSales(): SalesPoint[] {
  const rng = createRng(23)
  const points: SalesPoint[] = []
  for (let k = 0; k < 22; k++) {
    const temperature = 2 + (k / 21) * 38
    points.push({ temperature, sales: Math.max(0.2, trueSales(temperature) + gaussian(rng) * 0.35) })
  }
  return points
}

export const ICE_CREAM_SALES: SalesPoint[] = makeSales()

/** Network input: temperature scaled to about [−2, 2]. */
export function scaleTemperature(temperature: number) {
  return (temperature - 20) / 10
}
