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

export type RegressionPoint = {
  x: number
  y: number
}

export function predictRegression(x: number, weight: number, bias: number) {
  return weight * x + bias
}

export function squaredError(actual: number, predicted: number) {
  return (actual - predicted) ** 2
}

export function mse(points: RegressionPoint[], weight: number, bias: number) {
  if (points.length === 0) return 0
  const total = points.reduce((sum, point) => {
    const predicted = predictRegression(point.x, weight, bias)
    return sum + squaredError(point.y, predicted)
  }, 0)
  return total / points.length
}

export function rmse(points: RegressionPoint[], weight: number, bias: number) {
  return Math.sqrt(mse(points, weight, bias))
}

export function mae(points: RegressionPoint[], weight: number, bias: number) {
  if (points.length === 0) return 0
  const total = points.reduce((sum, point) => {
    const predicted = predictRegression(point.x, weight, bias)
    return sum + Math.abs(point.y - predicted)
  }, 0)
  return total / points.length
}

export function rSquared(
  points: RegressionPoint[],
  weight: number,
  bias: number,
) {
  if (points.length === 0) return 0
  const meanY = points.reduce((sum, point) => sum + point.y, 0) / points.length
  const ssTot = points.reduce(
    (sum, point) => sum + (point.y - meanY) ** 2,
    0,
  )
  if (ssTot === 0) return 1
  const ssRes = points.reduce((sum, point) => {
    const predicted = predictRegression(point.x, weight, bias)
    return sum + (point.y - predicted) ** 2
  }, 0)
  return 1 - ssRes / ssTot
}

export function gradientDescentStepRegression(
  points: RegressionPoint[],
  weight: number,
  bias: number,
  learningRate: number,
) {
  let weightGradient = 0
  let biasGradient = 0

  for (const point of points) {
    const predicted = predictRegression(point.x, weight, bias)
    const error = predicted - point.y
    weightGradient += error * point.x
    biasGradient += error
  }

  const n = points.length
  return {
    weight: weight - (learningRate / n) * weightGradient,
    bias: bias - (learningRate / n) * biasGradient,
  }
}

export function normalEquation(points: RegressionPoint[]) {
  if (points.length === 0) return { weight: 0, bias: 0 }

  const n = points.length
  const meanX = points.reduce((sum, point) => sum + point.x, 0) / n
  const meanY = points.reduce((sum, point) => sum + point.y, 0) / n

  let numerator = 0
  let denominator = 0
  for (const point of points) {
    const dx = point.x - meanX
    numerator += dx * (point.y - meanY)
    denominator += dx * dx
  }

  const weight = denominator === 0 ? 0 : numerator / denominator
  const bias = meanY - weight * meanX

  return { weight, bias }
}
