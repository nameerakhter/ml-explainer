import { useState } from 'react'

import NetworkDiagram from './network-diagram'
import { Switch } from './switch'

import { Playground, Readout, Value } from '@/components/lesson'
import { activationsFor, createNetwork, type Network } from '@/lib/ml/nn'
import { createRng } from '@/lib/ml/random'
import { TryThis } from '@/routes/_app/perceptron/-components/kit'

/** XOR by hand: an OR neuron, an AND neuron, and an output that says "OR but not AND". */
function handBuiltXor(): Network {
  const net = createNetwork({ sizes: [2, 2, 1], activation: 'sigmoid' }, createRng(1))
  const p = net.params
  // Layer 0 weights (row-major [unit][input]), then biases.
  p.set([10, 10, 10, 10], 0)
  p.set([-5, -15], 4)
  // Layer 1 weights and bias.
  p.set([10, -10], 6)
  p[8] = -5
  return net
}

const NET = handBuiltXor()

const fmt = (v: number) => v.toFixed(2)

/** Flip the two switches and watch the hand-built network compute XOR. */
export default function HandBuiltXor() {
  const [a, setA] = useState(false)
  const [b, setB] = useState(false)
  const [seen, setSeen] = useState<ReadonlySet<string>>(() => new Set(['00']))
  const x = [a ? 1 : 0, b ? 1 : 0]
  const acts = activationsFor(NET, x)
  const [orNeuron, andNeuron] = acts[1]
  const out = acts[2][0]
  const z = 10 * orNeuron - 10 * andNeuron - 5

  const flip = (which: 'a' | 'b', value: boolean) => {
    const nextA = which === 'a' ? value : a
    const nextB = which === 'b' ? value : b
    if (which === 'a') setA(value)
    else setB(value)
    setSeen(new Set([...seen, `${nextA ? 1 : 0}${nextB ? 1 : 0}`]))
  }

  return (
    <Playground
      title="A hand-built XOR network"
      description="Nobody trained these weights: we chose them. Flip the switches and follow the numbers."
      legend={[
        { label: 'positive weight', color: 'var(--viz-class-b)', shape: 'line' },
        { label: 'negative weight', color: 'var(--viz-class-a)', shape: 'line' },
        { label: 'bright node = neuron is firing (close to 1)', color: 'var(--viz-class-b)', shape: 'circle' },
      ]}
      readout={
        <Readout>
          <p>
            Switch A is {a ? 'up' : 'down'}, switch B is {b ? 'up' : 'down'}. The OR neuron outputs{' '}
            <Value>{fmt(orNeuron)}</Value> and the AND neuron outputs <Value>{fmt(andNeuron)}</Value>. The output neuron
            computes 10 × {fmt(orNeuron)} − 10 × {fmt(andNeuron)} − 5 = <Value>{z.toFixed(2)}</Value>, and the sigmoid turns
            that into <Value>{(out * 100).toFixed(0)}%</Value>: the light is {out >= 0.5 ? 'on' : 'off'}.
          </p>
        </Readout>
      }
      controls={
        <>
          <Switch label="Switch A (x₁)" checked={a} onChange={(v) => flip('a', v)} />
          <Switch label="Switch B (x₂)" checked={b} onChange={(v) => flip('b', v)} />
        </>
      }
      footer={
        <TryThis
          goals={[
            { id: 'one', label: 'Turn the light on.', done: out >= 0.5 },
            { id: 'all', label: 'Try all four switch positions. When are both hidden neurons firing?', done: seen.size === 4 },
          ]}
        />
      }
    >
      <div className="grid gap-4">
        <div className="mx-auto w-full max-w-lg">
          <NetworkDiagram net={NET} activations={acts} inputLabels={['A', 'B']} showValues weightScale={10} height={220} />
        </div>
        <div className="grid gap-2 text-center text-sm sm:grid-cols-2">
          <p className="bg-muted/40 rounded-md px-3 py-2">
            Top hidden neuron = <strong>OR</strong>: σ(10A + 10B − 5)
          </p>
          <p className="bg-muted/40 rounded-md px-3 py-2">
            Bottom hidden neuron = <strong>AND</strong>: σ(10A + 10B − 15)
          </p>
        </div>
      </div>
    </Playground>
  )
}
