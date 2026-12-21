/**
 * Running example for k-nearest neighbors, decision trees and random forests:
 * cats and dogs described by two measurements.
 *
 * Hand-made. Sizes are realistic for house cats and small-to-medium dogs: small dogs
 * (like chihuahuas) are lighter and shorter than cats, bigger dogs are heavier and taller,
 * and a few breeds overlap with cats. Exact values are invented for teaching.
 */

export type Pet = {
  /** Weight in kg. */
  weight: number
  /** Height at the shoulder in cm. */
  height: number
  /** 0 = cat, 1 = dog. */
  label: 0 | 1
}

export const PET_CLASSES = ['cat', 'dog'] as const

export const PET_FEATURES = [
  { key: 'weight', name: 'weight', unit: 'kg' },
  { key: 'height', name: 'height', unit: 'cm' },
] as const

export const PET_RANGES = {
  weight: { min: 0, max: 16 },
  height: { min: 12, max: 48 },
}

const cat = (weight: number, height: number): Pet => ({ weight, height, label: 0 })
const dog = (weight: number, height: number): Pet => ({ weight, height, label: 1 })

export const PETS: Pet[] = [
  // House cats
  cat(3.4, 24), cat(3.9, 25.5), cat(4.2, 23.5), cat(4.5, 26), cat(4.8, 27.5),
  cat(5.1, 25), cat(5.4, 28), cat(3.6, 27), cat(4.0, 28.5), cat(5.8, 26.5),
  cat(6.2, 29), cat(4.6, 29.5), cat(5.5, 30.5), cat(3.2, 26), cat(6.6, 28),
  // Big cats (like Maine Coons)
  cat(7.6, 31), cat(8.2, 32.5),
  // Small dogs (like chihuahuas and Yorkshire terriers)
  dog(1.8, 16.5), dog(2.3, 19), dog(2.7, 17.5), dog(3.1, 21), dog(2.0, 21.5), dog(3.6, 20),
  // Dogs that overlap with cats (like Shih Tzus and pugs)
  dog(6.0, 25), dog(7.0, 27), dog(5.2, 23), dog(4.4, 30),
  // Medium dogs (like beagles and spaniels)
  dog(9.0, 37), dog(10.5, 39), dog(12.0, 42), dog(8.6, 34.5), dog(11.2, 36),
  dog(13.4, 44), dog(14.2, 40.5), dog(9.6, 33), dog(7.8, 35.5), dog(12.6, 38),
  dog(10.0, 43), dog(8.0, 29.5),
]
