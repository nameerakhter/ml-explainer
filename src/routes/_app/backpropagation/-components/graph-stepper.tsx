import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
import { useState } from 'react'

import { Playground, Readout } from '@/components/lesson'
import { Button } from '@/components/ui/button'
import { ParamSlider } from '@/components/viz'
import {
  backwardGraph,
  forwardGraph,
  GRAPH_OPS,
  localDerivatives,
  updateGraphParams,
  type GraphParams,
  type NodeId,
} from '@/lib/ml/backprop-graph'
import { Segmented, TryThis } from '@/routes/_app/perceptron/-components/kit'

const START: GraphParams = { w1: 0.5, b1: 0.1, w2: -0.8, b2: 0.2 }
const SOFTNESS = 0.8

/**
 * Positions in a 300 × 360 viewBox. It stays narrow on purpose: the SVG renders at about 1:1 on a
 * phone, so 12px text stays readable. Row 1 runs left to right, row 2 comes back right to left,
 * and the knobs (w₂, b₂) hang below the operations they feed.
 */
const VIEW_W = 300
const VIEW_H = 360
const POS: Record<NodeId, [number, number]> = {
  x: [44, 46],
  w1: [124, 46],
  b1: [204, 46],
  m1: [44, 130],
  z1: [150, 130],
  h: [256, 130],
  m2: [256, 214],
  z2: [150, 214],
  p: [44, 214],
  w2: [256, 310],
  b2: [150, 310],
  L: [44, 310],
}

const NAMES: Record<NodeId, string> = {
  x: 'x',
  w1: 'w₁',
  b1: 'b₁',
  m1: 'w₁x',
  z1: 'z₁',
  h: 'h',
  w2: 'w₂',
  b2: 'b₂',
  m2: 'w₂h',
  z2: 'z₂',
  p: 'p',
  L: 'L',
}

/** Where each gradient badge sits relative to its node (default: below). Chosen to dodge edges and labels. */
const BADGE_OFFSET: Partial<Record<NodeId, [number, number]>> = {
  w1: [0, -35],
  b1: [0, -35],
  h: [6, -35],
  m2: [-40, -26],
  z2: [32, 31],
  p: [32, 31],
}

/** Where each operation badge (×, +, tanh…) sits: offset from the node, and which side the text grows to. */
const OP_BADGE: Partial<
  Record<NodeId, { dx: number; dy: number; anchor: 'start' | 'end' }>
> = {
  m1: { dx: -24, dy: -22, anchor: 'end' },
  z1: { dx: -24, dy: -22, anchor: 'end' },
  h: { dx: -24, dy: -22, anchor: 'end' },
  m2: { dx: 24, dy: -22, anchor: 'start' },
  z2: { dx: -24, dy: -22, anchor: 'end' },
  p: { dx: 24, dy: -22, anchor: 'start' },
  L: { dx: 24, dy: -22, anchor: 'start' },
}

const PARAMS: NodeId[] = ['w1', 'b1', 'w2', 'b2']
const LEAVES: NodeId[] = ['x', ...PARAMS]
const FORWARD_STEPS = GRAPH_OPS.length // 7
const BACKWARD_START = FORWARD_STEPS + 1 // 8: ∂L/∂L = 1
const LAST_BACKWARD = BACKWARD_START + GRAPH_OPS.length // 15
const UPDATE_STEP = LAST_BACKWARD + 1 // 16

const f2 = (v: number) => (v < 0 ? `−${Math.abs(v).toFixed(2)}` : v.toFixed(2))
const f3 = (v: number) => (v < 0 ? `−${Math.abs(v).toFixed(3)}` : v.toFixed(3))

/** Which ops have been computed (forward) and which ops have passed blame back (backward). */
function progress(step: number) {
  const forwardDone = Math.min(step, FORWARD_STEPS)
  const backwardOps =
    step >= BACKWARD_START
      ? Math.min(step - BACKWARD_START, GRAPH_OPS.length)
      : -1
  return { forwardDone, backwardOps }
}

/** A forward pass, then a backward pass, one operation at a time. */
export default function GraphStepper() {
  const [params, setParams] = useState<GraphParams>(START)
  const [y, setY] = useState<0 | 1>(1)
  const [step, setStep] = useState(0)
  const [lossHistory, setLossHistory] = useState<number[]>([])
  const [learningRate, setLearningRate] = useState(0.5)
  const [sawBackward, setSawBackward] = useState(false)
  const [flippedAfterBackward, setFlippedAfterBackward] = useState(false)

  const input = { x: SOFTNESS, y }
  const values = forwardGraph(params, input)
  const grads = backwardGraph(values, y)
  const edges = localDerivatives(values, y)
  const updated = updateGraphParams(params, grads, learningRate)
  const updatedLoss = forwardGraph(updated, input).L

  const { forwardDone, backwardOps } = progress(step)
  const known = new Set<NodeId>([
    ...LEAVES,
    ...GRAPH_OPS.slice(0, forwardDone).map((op) => op.output),
  ])
  const gradKnown = new Set<NodeId>()
  if (backwardOps >= 0) {
    gradKnown.add('L')
    for (let k = 0; k < backwardOps; k++)
      for (const n of GRAPH_OPS[GRAPH_OPS.length - 1 - k].inputs)
        gradKnown.add(n)
  }
  const activeOp =
    step >= 1 && step <= FORWARD_STEPS
      ? GRAPH_OPS[step - 1]
      : step > BACKWARD_START && step <= LAST_BACKWARD
        ? GRAPH_OPS[GRAPH_OPS.length - (step - BACKWARD_START)]
        : null
  const isBackward = step > BACKWARD_START

  const next = () => {
    if (step === UPDATE_STEP) {
      setParams(updated)
      setLossHistory([...lossHistory, values.L])
      setStep(1)
      return
    }
    if (step + 1 > BACKWARD_START) setSawBackward(true)
    setStep(step + 1)
  }

  const narration = (() => {
    if (step === 0)
      return (
        <>
          A mango with softness x = {SOFTNESS} is{' '}
          {y === 1 ? 'ripe' : 'not ripe'} (y = {y}). The network has four knobs:
          w₁ = {f2(params.w1)}, b₁ = {f2(params.b1)}, w₂ = {f2(params.w2)}, b₂ ={' '}
          {f2(params.b2)}. Press Next to push the mango through the network.
        </>
      )
    if (step <= FORWARD_STEPS) {
      const op = GRAPH_OPS[step - 1]
      const texts: Record<string, React.ReactNode> = {
        m1: (
          <>
            Multiply: w₁ × x = {f2(params.w1)} × {SOFTNESS} = {f3(values.m1)}.
          </>
        ),
        z1: (
          <>
            Add the bias: z₁ = {f3(values.m1)} + {f2(params.b1)} ={' '}
            {f3(values.z1)}.
          </>
        ),
        h: (
          <>
            Bend it: h = tanh({f3(values.z1)}) = {f3(values.h)}. This is the
            hidden neuron’s output.
          </>
        ),
        m2: (
          <>
            Multiply: w₂ × h = {f2(params.w2)} × {f3(values.h)} ={' '}
            {f3(values.m2)}.
          </>
        ),
        z2: (
          <>
            Add the bias: z₂ = {f3(values.m2)} + {f2(params.b2)} ={' '}
            {f3(values.z2)}.
          </>
        ),
        p: (
          <>
            Squash: p = σ({f3(values.z2)}) = {f3(values.p)}. The network is{' '}
            {(values.p * 100).toFixed(0)}% sure the mango is ripe.
          </>
        ),
        L: (
          <>
            Score it: the log loss is L = {f3(values.L)}.{' '}
            {y === 1
              ? 'The mango is ripe, so a low p is punished.'
              : 'The mango is not ripe, so a high p is punished.'}{' '}
            The forward pass is done. Next, find out how much each knob is to
            blame.
          </>
        ),
      }
      return texts[op.output]
    }
    if (step === BACKWARD_START)
      return (
        <>
          The backward pass starts at the end. How much does L change if L
          changes by a little? By exactly that much, so ∂L/∂L = 1. Now we walk
          back, one operation at a time, and multiply by each operation’s local
          slope.
        </>
      )
    if (step <= LAST_BACKWARD && activeOp) {
      const op = activeOp
      const outGrad = grads[op.output]
      const parts = op.inputs.map((inputId) => {
        const edge = edges.find(
          (e) => e.from === inputId && e.to === op.output,
        )!
        return (
          <span key={inputId}>
            {' '}
            ∂L/∂{NAMES[inputId]} = {f3(outGrad)} × {f3(edge.local)} ={' '}
            <strong>{f3(grads[inputId])}</strong>.
          </span>
        )
      })
      const why: Record<string, string> = {
        L: 'The log loss changes by −1/p for a small change in p (when y = 1) or 1/(1 − p) (when y = 0).',
        p: 'The sigmoid’s slope is p(1 − p).',
        z2: 'An addition passes the blame through unchanged (slope 1) to both of its inputs.',
        m2: 'A multiplication sends each input the other input’s value as its slope.',
        h: 'Tanh’s slope is 1 − h².',
        z1: 'Addition again: both inputs get the same blame.',
        m1: 'Multiplication again: w₁ gets x as its slope (and x gets w₁, but x is data, so we will not change it).',
      }
      return (
        <>
          Back through “{op.label}”. {why[op.output]} Chain rule: blame from
          above × local slope.
          {parts}
        </>
      )
    }
    return (
      <>
        All four knobs have a gradient. Gradient descent moves each knob a
        little against its gradient (learning rate {learningRate.toFixed(2)}):
        w₁ {f2(params.w1)} → {f2(updated.w1)}, b₁ {f2(params.b1)} →{' '}
        {f2(updated.b1)}, w₂ {f2(params.w2)} → {f2(updated.w2)}, b₂{' '}
        {f2(params.b2)} → {f2(updated.b2)}. The loss would drop from{' '}
        {f3(values.L)} to <strong>{f3(updatedLoss)}</strong>. Press Next to
        apply the update and start the next forward pass.
      </>
    )
  })()

  const opBadge: Partial<Record<NodeId, string>> = {
    m1: '×',
    z1: '+',
    h: 'tanh',
    m2: '×',
    z2: '+',
    p: 'σ',
    L: 'loss',
  }

  const stage =
    step === 0
      ? 'Ready'
      : step <= FORWARD_STEPS
        ? `Forward pass · step ${step} of ${FORWARD_STEPS}`
        : step <= LAST_BACKWARD
          ? `Backward pass · step ${step - FORWARD_STEPS} of ${LAST_BACKWARD - FORWARD_STEPS}`
          : 'Update'

  return (
    <Playground
      title="Forward, then backward, one operation at a time"
      description="Each circle holds a number. Plain numbers come from the forward pass. Purple numbers are gradients: how much the loss changes per unit change of that number."
      legend={[
        {
          label: 'a knob we can learn',
          color: 'var(--viz-model)',
          shape: 'ring',
        },
        { label: 'computed value', color: 'var(--foreground)', shape: 'ring' },
        {
          label: 'gradient ∂L/∂(this)',
          color: 'var(--viz-gradient)',
          shape: 'square',
        },
        {
          label: 'local slope on an edge',
          color: 'var(--viz-gradient)',
          shape: 'line',
        },
      ]}
      onReset={() => {
        setParams(START)
        setStep(0)
        setLossHistory([])
      }}
      readout={
        <Readout>
          <p className="text-muted-foreground text-xs font-semibold tracking-wider uppercase">
            {stage}
            {lossHistory.length > 0
              ? ` · updates so far: ${lossHistory.length}`
              : ''}
          </p>
          <p>{narration}</p>
          {lossHistory.length > 0 ? (
            <p className="text-muted-foreground tabular text-sm">
              Loss by update:{' '}
              {[...lossHistory, values.L].map((l) => l.toFixed(3)).join(' → ')}
            </p>
          ) : null}
        </Readout>
      }
      controls={
        <>
          <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
            <Button
              size="lg"
              variant="outline"
              onClick={() => setStep(Math.max(0, step - 1))}
              disabled={step === 0}
            >
              <ChevronLeftIcon data-icon="inline-start" />
              Back
            </Button>
            <Button size="lg" onClick={next} className="min-w-28">
              {step === UPDATE_STEP ? 'Apply update' : 'Next'}
              <ChevronRightIcon data-icon="inline-end" />
            </Button>
          </div>
          <Segmented
            label="This mango is…"
            value={y === 1 ? 'ripe' : 'unripe'}
            options={[
              { value: 'ripe', label: 'ripe (y = 1)' },
              { value: 'unripe', label: 'not ripe (y = 0)' },
            ]}
            onChange={(value) => {
              setY(value === 'ripe' ? 1 : 0)
              if (step > BACKWARD_START) setFlippedAfterBackward(true)
            }}
          />
          <ParamSlider
            label="Learning rate"
            description="How far each knob moves on the update step."
            value={learningRate}
            min={0.1}
            max={2}
            step={0.1}
            valueText={(v) =>
              `${v.toFixed(1)}, ${v < 0.6 ? 'small' : v < 1.3 ? 'medium' : 'big'} steps`
            }
            onChange={setLearningRate}
          />
        </>
      }
      footer={
        <TryThis
          goals={[
            {
              id: 'full',
              label: 'Step through one full forward and backward pass.',
              done: sawBackward && step >= LAST_BACKWARD,
            },
            {
              id: 'three',
              label: 'Apply 3 updates. Does the loss go down every time?',
              done: lossHistory.length >= 3,
            },
            {
              id: 'flip',
              label:
                'After a backward pass, switch the mango to “not ripe”. Which gradients change sign?',
              done: flippedAfterBackward,
            },
          ]}
        />
      }
    >
      <div className="mx-auto w-full max-w-md">
        <svg
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          role="img"
          aria-label="Computational graph of a tiny network: input x and knob w₁ feed a multiply, then add b₁, then tanh, then multiply by w₂, add b₂, a sigmoid, and the log loss."
          className="h-auto w-full"
        >
          {GRAPH_OPS.map((op) =>
            op.inputs.map((inputId) => {
              const [x1, y1] = POS[inputId]
              const [x2, y2] = POS[op.output]
              const forwardLit = known.has(op.output)
              const backwardLit =
                isBackward && gradKnown.has(inputId) && inputId !== 'x'
              const isActive = activeOp?.output === op.output
              const edge = edges.find(
                (e) => e.from === inputId && e.to === op.output,
              )!
              return (
                <g key={`${inputId}-${op.output}`}>
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={
                      backwardLit ? 'var(--viz-gradient)' : 'var(--foreground)'
                    }
                    strokeOpacity={forwardLit || backwardLit ? 0.85 : 0.2}
                    strokeWidth={isActive ? 3.5 : backwardLit ? 2.5 : 1.5}
                  />
                  {backwardLit ? (
                    <text
                      x={(x1 + x2) / 2}
                      y={(y1 + y2) / 2 + 4}
                      textAnchor="middle"
                      stroke="var(--card)"
                      strokeWidth={4}
                      strokeLinejoin="round"
                      paintOrder="stroke"
                      className="fill-viz-gradient tabular text-[12px] font-semibold"
                    >
                      ×{f2(edge.local)}
                    </text>
                  ) : null}
                </g>
              )
            }),
          )}
          {(Object.keys(POS) as NodeId[]).map((id) => {
            const [cx, cy] = POS[id]
            const isParam = PARAMS.includes(id)
            const isKnown = known.has(id)
            const showGrad = gradKnown.has(id) && id !== 'x'
            const value = id === 'x' ? SOFTNESS : values[id]
            const isActive =
              activeOp?.output === id ||
              (isBackward && activeOp?.inputs.includes(id))
            const op = OP_BADGE[id]
            const [bx, by] = BADGE_OFFSET[id] ?? [0, 35]
            return (
              <g key={id}>
                <circle cx={cx} cy={cy} r={22} fill="var(--card)" />
                <circle
                  cx={cx}
                  cy={cy}
                  r={22}
                  fill={isParam ? 'var(--viz-model)' : 'var(--card)'}
                  fillOpacity={isParam ? 0.18 : 1}
                  stroke={
                    isActive
                      ? 'var(--viz-highlight)'
                      : isParam
                        ? 'var(--viz-model)'
                        : 'var(--foreground)'
                  }
                  strokeOpacity={isKnown ? 1 : 0.3}
                  strokeWidth={isActive ? 3.5 : 1.5}
                />
                {op && opBadge[id] ? (
                  <text
                    x={cx + op.dx}
                    y={cy + op.dy}
                    textAnchor={op.anchor}
                    stroke="var(--card)"
                    strokeWidth={4}
                    strokeLinejoin="round"
                    paintOrder="stroke"
                    className="fill-muted-foreground text-[12px]"
                  >
                    {opBadge[id]}
                  </text>
                ) : null}
                <text
                  x={cx}
                  y={cy - 4}
                  textAnchor="middle"
                  className="fill-muted-foreground text-[12px]"
                >
                  {NAMES[id]}
                </text>
                <text
                  x={cx}
                  y={cy + 10}
                  textAnchor="middle"
                  className="fill-foreground tabular text-[12px] font-semibold"
                >
                  {isKnown ? f2(value) : '?'}
                </text>
                {showGrad ? (
                  <g transform={`translate(${cx + bx}, ${cy + by})`}>
                    <rect
                      x={-25}
                      y={-9}
                      width={50}
                      height={18}
                      rx={5}
                      fill="var(--viz-gradient)"
                    />
                    <text
                      x={0}
                      y={4.5}
                      textAnchor="middle"
                      className="fill-background tabular text-[12px] font-semibold"
                    >
                      {f2(grads[id])}
                    </text>
                  </g>
                ) : null}
              </g>
            )
          })}
        </svg>
      </div>
    </Playground>
  )
}
