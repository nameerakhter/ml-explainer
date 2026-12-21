import { createRandom } from '../seeded-random'

/**
 * The running example for the "Start here" track: an ice-cream cart that wants to
 * predict how many cones it will sell from the day's weather.
 *
 * Hand-made so the numbers stay friendly. The hidden rule used to make the numbers is roughly
 * cones ≈ 85 + 5 × (temperature − 20) + 12 on weekends − 15 when it rains, plus noise.
 */
export type IceCreamDay = {
  id: number
  /** Short label shown in tables, e.g. "Mon 3". */
  label: string
  /** Day of the month (1–31). Unrelated to sales on purpose. */
  dayOfMonth: number
  temperature: number
  sunshineHours: number
  rain: boolean
  weekend: boolean
  cones: number
}

export const ICE_CREAM_DAYS: IceCreamDay[] = [
  { id: 1, label: 'Mon 3', dayOfMonth: 3, temperature: 11, sunshineHours: 1, rain: true, weekend: false, cones: 29 },
  { id: 2, label: 'Sat 8', dayOfMonth: 8, temperature: 13, sunshineHours: 4, rain: false, weekend: true, cones: 56 },
  { id: 3, label: 'Tue 11', dayOfMonth: 11, temperature: 15, sunshineHours: 2, rain: true, weekend: false, cones: 52 },
  { id: 4, label: 'Thu 13', dayOfMonth: 13, temperature: 17, sunshineHours: 6, rain: false, weekend: false, cones: 67 },
  { id: 5, label: 'Wed 19', dayOfMonth: 19, temperature: 18, sunshineHours: 3, rain: true, weekend: false, cones: 65 },
  { id: 6, label: 'Sun 23', dayOfMonth: 23, temperature: 19, sunshineHours: 7, rain: false, weekend: true, cones: 84 },
  { id: 7, label: 'Fri 28', dayOfMonth: 28, temperature: 21, sunshineHours: 8, rain: false, weekend: false, cones: 96 },
  { id: 8, label: 'Sat 1', dayOfMonth: 1, temperature: 22, sunshineHours: 9, rain: false, weekend: true, cones: 105 },
  { id: 9, label: 'Mon 10', dayOfMonth: 10, temperature: 23, sunshineHours: 5, rain: true, weekend: false, cones: 88 },
  { id: 10, label: 'Wed 26', dayOfMonth: 26, temperature: 25, sunshineHours: 10, rain: false, weekend: false, cones: 101 },
  { id: 11, label: 'Sun 6', dayOfMonth: 6, temperature: 27, sunshineHours: 11, rain: false, weekend: true, cones: 128 },
  { id: 12, label: 'Tue 15', dayOfMonth: 15, temperature: 29, sunshineHours: 12, rain: false, weekend: false, cones: 138 },
]

/**
 * The model in this track measures temperature from a mild 20 °C day:
 * cones = b + w × (temperature − 20). So b means "cones on a 20 °C day".
 */
export const REFERENCE_TEMPERATURE = 20

/** Temperature and cones only, as {x, y} points (x in °C). */
export const ICE_CREAM_POINTS = ICE_CREAM_DAYS.map((day) => ({
  x: day.temperature,
  y: day.cones,
}))

/**
 * A larger, seeded set of days for the stochastic gradient descent lesson.
 * Same hidden rule as the hand-made days, without weekend or rain effects.
 */
export function makeManyIceCreamDays(count: number, seed = 7) {
  const random = createRandom(seed)
  return Array.from({ length: count }, () => {
    const temperature = Math.min(33, Math.max(7, random.normal(20, 5.5)))
    const cones = Math.max(
      0,
      85 + 5 * (temperature - REFERENCE_TEMPERATURE) + random.normal(0, 12),
    )
    return { x: Math.round(temperature * 10) / 10, y: Math.round(cones) }
  })
}
