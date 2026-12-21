import { useState } from 'react'

import { InteractivePanel } from '@/components/ml-explainer'
import { Button } from '@/components/ui/button'
import {
  backwardGraph,
  forwardGraph,
  GRAPH_OPS,
  localDerivatives,
  updateGraphParams,
  type GraphParams,
  type NodeId,
} from '@/lib/ml/backprop-graph'
import { Legend, ParamSlider, Readout, Segmented, TryThis } from '@/routes/_app/perceptron/-components/kit'

const START: GraphParams = { w1: 0.5, b1: 0.1, w2: -0.8, b2: 0.2 }
const SOFTNESS = 0.8

/** Positions in a 462 × 346 viewBox: row 1 runs left to right, row 2 comes back right to left. */
const POS: Record<NodeId, [number, number]> = {
  x: [32, 44],
  w1: [32, 150],
  m1: [132, 97],
  b1: [272, 32],
  z1: [232, 97],
  h: [332, 97],
  w2: [430, 247],
  m2: [332, 247],
  b2: [272, 318],
  z2: [232, 247],
  p: [132, 247],
  L: [32, 247],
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

/** Where each gradient badge sits relative to its node (default: below). */
const BADGE_OFFSET: Partial<Record<NodeId, [number, number]>> = { b1: [-54, 0], b2: [54, 0] }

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
  const backwardOps = step >= BACKWARD_START ? Math.min(step - BACKWARD_START, GRAPH_OPS.length) : -1
  return { forwardDone, backwardOps }
}

/** Figure 1: a forward pass, then a backward pass, one operation at a time. */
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
  const known = new Set<NodeId>([...LEAVES, ...GRAPH_OPS.slice(0, forwardDone).map((op) => op.output)])
  const gradKnown = new Set<NodeId>()
  if (backwardOps >= 0) {
    gradKnown.add('L')
    for (let k = 0; k < backwardOps; k++) for (const n of GRAPH_OPS[GRAPH_OPS.length - 1 - k].inputs) gradKnown.add(n)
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
          A mango with softness x = {SOFTNESS} is {y === 1 ? 'ripe' : 'not ripe'} (y = {y}). The network has four knobs: w₁ ={' '}
          {f2(params.w1)}, b₁ = {f2(params.b1)}, w₂ = {f2(params.w2)}, b₂ = {f2(params.b2)}. Press Next to push the mango
          through the network.
        </>
      )
    if (step <= FORWARD_STEPS) {
      const op = GRAPH_OPS[step - 1]
      const texts: Record<string, React.ReactNode> = {
        m1: <>Multiply: w₁ × x = {f2(params.w1)} × {SOFTNESS} = {f3(values.m1)}.</>,
        z1: <>Add the bias: z₁ = {f3(values.m1)} + {f2(params.b1)} = {f3(values.z1)}.</>,
        h: <>Bend it: h = tanh({f3(values.z1)}) = {f3(values.h)}. This is the hidden neuron’s output.</>,
        m2: <>Multiply: w₂ × h = {f2(params.w2)} × {f3(values.h)} = {f3(values.m2)}.</>,
        z2: <>Add the bias: z₂ = {f3(values.m2)} + {f2(params.b2)} = {f3(values.z2)}.</>,
        p: <>Squash: p = σ({f3(values.z2)}) = {f3(values.p)}. The network is {(values.p * 100).toFixed(0)}% sure the mango is ripe.</>,
        L: (
          <>
            Score it: the log loss is L = {f3(values.L)}. {y === 1 ? 'The mango is ripe, so a low p is punished.' : 'The mango is not ripe, so a high p is punished.'}{' '}
            The forward pass is done. Next, find out how much each knob is to blame.
          </>
        ),
      }
      return texts[op.output]
    }
    if (step === BACKWARD_START)
      return (
        <>
          The backward pass starts at the end. How much does L change if L changes by a little? By exactly that much, so
          ∂L/∂L = 1. Now we walk back, one operation at a time, and multiply by each operation’s local slope.
        </>
      )
    if (step <= LAST_BACKWARD && activeOp) {
      const op = activeOp
      const outGrad = grads[op.output]
      const parts = op.inputs.map((inputId) => {
        const edge = edges.find((e) => e.from === inputId && e.to === op.output)!
        return (
          <span key={inputId}>
            {' '}
            ∂L/∂{NAMES[inputId]} = {f3(outGrad)} × {f3(edge.local)} = <strong>{f3(grads[inputId])}</strong>.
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
          Back through “{op.label}”. {why[op.output]} Chain rule: blame from above × local slope.
          {parts}
        </>
      )
    }
    return (
      <>
        All four knobs have a gradient. Gradient descent moves each knob a little against its gradient (learning rate{' '}
        {learningRate.toFixed(2)}): w₁ {f2(params.w1)} → {f2(updated.w1)}, b₁ {f2(params.b1)} → {f2(updated.b1)}, w₂{' '}
        {f2(params.w2)} → {f2(updated.w2)}, b₂ {f2(params.b2)} → {f2(updated.b2)}. The loss would drop from {f3(values.L)}{' '}
        to <strong>{f3(updatedLoss)}</strong>. Press Next to apply the update and start the next forward pass.
      </>
    )
  })()

  const opBadge: Partial<Record<NodeId, string>> = { m1: '×', z1: '+', h: 'tanh', m2: '×', z2: '+', p: 'σ', L: 'loss' }

  return (
    <InteractivePanel
      title="Figure 1 · Forward, then backward, one operation at a time"
      description="Each circle holds a number. Black numbers come from the forward pass. Purple numbers are gradients: how much the loss changes per unit change of that number."
    >
      <div className="grid gap-5">
        <Legend
          items={[
            { label: 'a knob we can learn', swatch: <circle cx="8" cy="8" r="6" fill="var(--ml-accent)" fillOpacity={0.25} stroke="var(--ml-accent)" strokeWidth={2} /> },
            { label: 'computed value', swatch: <circle cx="8" cy="8" r="6" fill="var(--card)" stroke="var(--foreground)" strokeWidth={1.5} /> },
            { label: 'gradient ∂L/∂(this)', swatch: <rect x="1" y="4" width="14" height="8" rx="3" fill="var(--ml-loss)" /> },
            { label: 'local slope on an edge', swatch: <line x1="1" y1="8" x2="15" y2="8" stroke="var(--ml-loss)" strokeWidth={3} /> },
          ]}
        />
        <div className="mx-auto w-full max-w-xl">
          <svg viewBox="0 0 462 346" role="img" aria-label="Computational graph of a tiny network" className="h-auto w-full">
            {GRAPH_OPS.map((op) =>
              op.inputs.map((inputId) => {
                const [x1, y1] = POS[inputId]
                const [x2, y2] = POS[op.output]
                const forwardLit = known.has(op.output)
                const backwardLit = isBackward && gradKnown.has(inputId) && inputId !== 'x'
                const isActive = activeOp?.output === op.output
                const edge = edges.find((e) => e.from === inputId && e.to === op.output)!
                return (
                  <g key={`${inputId}-${op.output}`}>
                    <line
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke={backwardLit ? 'var(--ml-loss)' : 'var(--foreground)'}
                      strokeOpacity={forwardLit || backwardLit ? 0.85 : 0.2}
                      strokeWidth={isActive ? 3.5 : backwardLit ? 2.5 : 1.5}
                    />
                    {backwardLit ? (
                      <text
                        x={(x1 + x2) / 2 + (y1 === y2 ? 0 : 9)}
                        y={(y1 + y2) / 2 - (y1 === y2 ? 6 : 0)}
                        textAnchor={y1 === y2 ? 'middle' : 'start'}
                        className="fill-ml-loss font-mono text-[10px] font-semibold"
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
              const isActive = activeOp?.output === id || (isBackward && activeOp?.inputs.includes(id))
              return (
                <g key={id}>
                  <circle cx={cx} cy={cy} r={24} fill="var(--card)" />
                  <circle
                    cx={cx}
                    cy={cy}
                    r={24}
                    fill={isParam ? 'var(--ml-accent)' : 'var(--card)'}
                    fillOpacity={isParam ? 0.18 : 1}
                    stroke={isActive ? 'var(--ml-margin)' : isParam ? 'var(--ml-accent)' : 'var(--foreground)'}
                    strokeOpacity={isKnown ? 1 : 0.3}
                    strokeWidth={isActive ? 3.5 : 1.5}
                  />
                  {opBadge[id] ? (
                    <text x={cx} y={cy - 29} textAnchor="middle" className="fill-muted-foreground text-[11px]">
                      {opBadge[id]}
                    </text>
                  ) : null}
                  <text x={cx} y={cy - 4} textAnchor="middle" className="fill-muted-foreground text-[11px]">
                    {NAMES[id]}
                  </text>
                  <text x={cx} y={cy + 11} textAnchor="middle" className="fill-foreground font-mono text-[12px] font-semibold">
                    {isKnown ? f2(value) : '?'}
                  </text>
                  {showGrad ? (
                    <g transform={`translate(${cx + (BADGE_OFFSET[id]?.[0] ?? 0)}, ${cy + (BADGE_OFFSET[id]?.[1] ?? 35)})`}>
                      <rect x={-25} y={-8} width={50} height={17} rx={5} fill="var(--ml-loss)" />
                      <text x={0} y={4.5} textAnchor="middle" className="fill-background font-mono text-[11px] font-semibold">
                        {f2(grads[id])}
                      </text>
                    </g>
                  ) : null}
                </g>
              )
            })}
          </svg>
        </div>
        <Readout>
          <p className="text-muted-foreground mb-1 text-xs font-semibold tracking-wider uppercase">
            {step === 0
              ? 'Ready'
              : step <= FORWARD_STEPS
                ? `Forward pass · step ${step} of ${FORWARD_STEPS}`
                : step <= LAST_BACKWARD
                  ? `Backward pass · step ${step - FORWARD_STEPS} of ${LAST_BACKWARD - FORWARD_STEPS}`
                  : 'Update'}
            {lossHistory.length > 0 ? ` · updates so far: ${lossHistory.length}` : ''}
          </p>
          {narration}
        </Readout>
        <div className="flex flex-wrap items-center gap-2">
          <Button size="lg" variant="outline" onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0}>
            Back
          </Button>
          <Button size="lg" onClick={next}>
            {step === UPDATE_STEP ? 'Apply update' : 'Next'}
          </Button>
          <Button
            size="lg"
            variant="ghost"
            onClick={() => {
              setParams(START)
              setStep(0)
              setLossHistory([])
            }}
          >
            Reset
          </Button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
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
          <ParamSlider label="Learning rate" value={learningRate} min={0.1} max={2} step={0.1} onChange={setLearningRate} />
        </div>
        {lossHistory.length > 0 ? (
          <p className="text-muted-foreground font-mono text-sm">
            loss by update: {[...lossHistory, values.L].map((l) => l.toFixed(3)).join(' → ')}
          </p>
        ) : null}
        <TryThis
          goals={[
            { id: 'full', label: 'Step through one full forward and backward pass.', done: sawBackward && step >= LAST_BACKWARD },
            { id: 'three', label: 'Apply 3 updates. Does the loss go down every time?', done: lossHistory.length >= 3 },
            {
              id: 'flip',
              label: 'After a backward pass, switch the mango to “not ripe”. Which gradients change sign?',
              done: flippedAfterBackward,
            },
          ]}
        />
      </div>
    </InteractivePanel>
  )
}
