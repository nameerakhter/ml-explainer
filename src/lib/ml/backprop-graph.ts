/**
 * The smallest network with a hidden layer, written as a computational graph:
 *
 *   m1 = w1·x     z1 = m1 + b1     h = tanh(z1)
 *   m2 = w2·h     z2 = m2 + b2     p = σ(z2)
 *   L  = −[y·ln p + (1 − y)·ln(1 − p)]
 *
 * `forwardGraph` computes every node's value. `backwardGraph` applies the chain rule one
 * operation at a time and returns ∂L/∂node for every node plus the local derivatives used.
 */

import { sigmoid } from './activations'

export type GraphParams = { w1: number; b1: number; w2: number; b2: number }
export type GraphInput = { x: number; y: 0 | 1 }

export type NodeId = 'x' | 'w1' | 'b1' | 'm1' | 'z1' | 'h' | 'w2' | 'b2' | 'm2' | 'z2' | 'p' | 'L'

export type GraphValues = Record<NodeId, number>

export function forwardGraph(params: GraphParams, input: GraphInput): GraphValues {
  const m1 = params.w1 * input.x
  const z1 = m1 + params.b1
  const h = Math.tanh(z1)
  const m2 = params.w2 * h
  const z2 = m2 + params.b2
  const p = sigmoid(z2)
  const q = Math.min(Math.max(p, 1e-12), 1 - 1e-12)
  const L = -(input.y * Math.log(q) + (1 - input.y) * Math.log(1 - q))
  return { x: input.x, w1: params.w1, b1: params.b1, m1, z1, h, w2: params.w2, b2: params.b2, m2, z2, p, L }
}

/** One edge of the graph: `from` feeds `to`, with local derivative ∂to/∂from. */
export type GraphEdge = { from: NodeId; to: NodeId; local: number; localTex: string }

/** One operation, in forward order. The backward pass visits them in reverse. */
export type GraphOp = { output: NodeId; inputs: NodeId[]; label: string }

export const GRAPH_OPS: GraphOp[] = [
  { output: 'm1', inputs: ['w1', 'x'], label: '×' },
  { output: 'z1', inputs: ['m1', 'b1'], label: '+' },
  { output: 'h', inputs: ['z1'], label: 'tanh' },
  { output: 'm2', inputs: ['w2', 'h'], label: '×' },
  { output: 'z2', inputs: ['m2', 'b2'], label: '+' },
  { output: 'p', inputs: ['z2'], label: 'σ' },
  { output: 'L', inputs: ['p'], label: 'log loss' },
]

export function localDerivatives(v: GraphValues, y: 0 | 1): GraphEdge[] {
  return [
    { from: 'w1', to: 'm1', local: v.x, localTex: 'x' },
    { from: 'x', to: 'm1', local: v.w1, localTex: 'w_1' },
    { from: 'm1', to: 'z1', local: 1, localTex: '1' },
    { from: 'b1', to: 'z1', local: 1, localTex: '1' },
    { from: 'z1', to: 'h', local: 1 - v.h * v.h, localTex: '1-h^2' },
    { from: 'w2', to: 'm2', local: v.h, localTex: 'h' },
    { from: 'h', to: 'm2', local: v.w2, localTex: 'w_2' },
    { from: 'm2', to: 'z2', local: 1, localTex: '1' },
    { from: 'b2', to: 'z2', local: 1, localTex: '1' },
    { from: 'z2', to: 'p', local: v.p * (1 - v.p), localTex: 'p(1-p)' },
    {
      from: 'p',
      to: 'L',
      local: -y / v.p + (1 - y) / (1 - v.p),
      localTex: y === 1 ? '-1/p' : '1/(1-p)',
    },
  ]
}

/** ∂L/∂node for every node, by the chain rule (reverse order of GRAPH_OPS). */
export function backwardGraph(v: GraphValues, y: 0 | 1): Record<NodeId, number> {
  const edges = localDerivatives(v, y)
  const grad = { L: 1 } as Record<NodeId, number>
  for (let k = GRAPH_OPS.length - 1; k >= 0; k--) {
    const op = GRAPH_OPS[k]
    for (const input of op.inputs) {
      const edge = edges.find((e) => e.from === input && e.to === op.output)
      if (!edge) continue
      grad[input] = (grad[input] ?? 0) + grad[op.output] * edge.local
    }
  }
  return grad
}

export function graphLoss(params: GraphParams, input: GraphInput) {
  return forwardGraph(params, input).L
}

/** Gradient descent step on the four parameters. */
export function updateGraphParams(params: GraphParams, grad: Record<NodeId, number>, learningRate: number): GraphParams {
  return {
    w1: params.w1 - learningRate * grad.w1,
    b1: params.b1 - learningRate * grad.b1,
    w2: params.w2 - learningRate * grad.w2,
    b2: params.b2 - learningRate * grad.b2,
  }
}

/** Worst relative error between backprop and finite differences, over the four parameters. */
export function graphGradientError(params: GraphParams, input: GraphInput, epsilon = 1e-6) {
  const grad = backwardGraph(forwardGraph(params, input), input.y)
  let worst = 0
  for (const key of ['w1', 'b1', 'w2', 'b2'] as const) {
    const plus = graphLoss({ ...params, [key]: params[key] + epsilon }, input)
    const minus = graphLoss({ ...params, [key]: params[key] - epsilon }, input)
    const numeric = (plus - minus) / (2 * epsilon)
    worst = Math.max(worst, Math.abs(numeric - grad[key]) / Math.max(1e-8, Math.abs(numeric) + Math.abs(grad[key])))
  }
  return worst
}
