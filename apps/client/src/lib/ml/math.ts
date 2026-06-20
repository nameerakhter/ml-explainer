export type Point2D = {
  x: number
  y: number
  label: 0 | 1
}

export function sigmoid(z: number): number {
  if (z > 20) return 1
  if (z < -20) return 0
  return 1 / (1 + Math.exp(-z))
}

export function logLoss(y: 0 | 1, probability: number): number {
  const p = Math.min(Math.max(probability, 1e-15), 1 - 1e-15)
  return -(y * Math.log(p) + (1 - y) * Math.log(1 - p))
}

export function predictProbability(x: number, weight: number, bias: number) {
  return sigmoid(weight * x + bias)
}

export function predictLabel(
  x: number,
  weight: number,
  bias: number,
  threshold = 0.5,
): 0 | 1 {
  return predictProbability(x, weight, bias) >= threshold ? 1 : 0
}

export function averageLogLoss(
  points: { x: number; label: 0 | 1 }[],
  weight: number,
  bias: number,
) {
  if (points.length === 0) return 0
  const total = points.reduce((sum, point) => {
    const probability = predictProbability(point.x, weight, bias)
    return sum + logLoss(point.label, probability)
  }, 0)
  return total / points.length
}

export function accuracy(
  points: { x: number; label: 0 | 1 }[],
  weight: number,
  bias: number,
) {
  if (points.length === 0) return 0
  const correct = points.filter(
    (point) => predictLabel(point.x, weight, bias) === point.label,
  ).length
  return correct / points.length
}

export function gradientDescentStep(
  points: { x: number; label: 0 | 1 }[],
  weight: number,
  bias: number,
  learningRate: number,
) {
  let weightGradient = 0
  let biasGradient = 0

  for (const point of points) {
    const probability = predictProbability(point.x, weight, bias)
    const error = probability - point.label
    weightGradient += error * point.x
    biasGradient += error
  }

  const n = points.length
  return {
    weight: weight - (learningRate / n) * weightGradient,
    bias: bias - (learningRate / n) * biasGradient,
  }
}

export function rbfKernel(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  gamma: number,
) {
  const distanceSquared = (x1 - x2) ** 2 + (y1 - y2) ** 2
  return Math.exp(-gamma * distanceSquared)
}

export function linearDecisionValue(x: number, y: number, w: number, b: number) {
  return w * x + b * y - 1
}

export function hingeLoss(margin: number) {
  return Math.max(0, 1 - margin)
}
