import type { Point2D } from './math'

/** Synthetic 1D data: email length (normalized) vs spam label */
export const SPAM_DATA: { x: number; label: 0 | 1 }[] = [
  { x: 0.15, label: 0 },
  { x: 0.22, label: 0 },
  { x: 0.28, label: 0 },
  { x: 0.35, label: 0 },
  { x: 0.41, label: 0 },
  { x: 0.48, label: 0 },
  { x: 0.52, label: 0 },
  { x: 0.58, label: 1 },
  { x: 0.63, label: 1 },
  { x: 0.67, label: 0 },
  { x: 0.71, label: 1 },
  { x: 0.76, label: 1 },
  { x: 0.81, label: 1 },
  { x: 0.85, label: 1 },
  { x: 0.89, label: 1 },
  { x: 0.93, label: 1 },
]

/** 2D linearly separable points for SVM margin demo */
export const LINEAR_SVM_DATA: Point2D[] = [
  { x: 1.2, y: 2.1, label: 0 },
  { x: 1.8, y: 1.5, label: 0 },
  { x: 2.1, y: 2.8, label: 0 },
  { x: 2.5, y: 1.9, label: 0 },
  { x: 3.0, y: 2.4, label: 0 },
  { x: 3.4, y: 1.7, label: 0 },
  { x: 4.8, y: 4.2, label: 1 },
  { x: 5.2, y: 5.1, label: 1 },
  { x: 5.6, y: 4.5, label: 1 },
  { x: 6.0, y: 5.8, label: 1 },
  { x: 6.4, y: 4.9, label: 1 },
  { x: 6.8, y: 5.5, label: 1 },
  { x: 3.8, y: 3.2, label: 0 },
  { x: 4.2, y: 3.8, label: 1 },
]

/** Non-linear 2D data for kernel SVM demo */
export const KERNEL_SVM_DATA: Point2D[] = [
  { x: 2, y: 2, label: 0 },
  { x: 2.5, y: 1.5, label: 0 },
  { x: 3, y: 2.5, label: 0 },
  { x: 1.5, y: 3, label: 0 },
  { x: 3.5, y: 1.8, label: 0 },
  { x: 5, y: 5, label: 1 },
  { x: 5.5, y: 4.5, label: 1 },
  { x: 4.5, y: 5.5, label: 1 },
  { x: 6, y: 5, label: 1 },
  { x: 5, y: 6, label: 1 },
  { x: 4, y: 4, label: 0 },
  { x: 6, y: 6, label: 1 },
  { x: 3, y: 5, label: 0 },
  { x: 5, y: 3, label: 0 },
]
