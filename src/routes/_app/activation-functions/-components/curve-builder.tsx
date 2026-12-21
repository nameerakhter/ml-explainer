import * as d3 from 'd3'
import { useState } from 'react'

import { InteractivePanel } from '@/components/ml-explainer'
import { Button } from '@/components/ui/button'
import { ACTIVATIONS } from '@/lib/ml/activations'
import { ICE_CREAM_SALES, scaleTemperature } from '@/lib/ml/datasets/ice-cream'
import { createNetwork, createTrainer, evaluate, type HiddenActivation, type Network, type Trainer, trainStep } from '@/lib/ml/nn'
import { createRng } from '@/lib/ml/random'
import {
  Legend,
  ParamSlider,
  Plot2D,
  Readout,
  Segmented,
  TryThis,
  useRafRunner,
} from '@/routes/_app/perceptron/-components/kit'

const NEURON_COLORS = ['var(--ml-accent)', 'var(--ml-support-vector)', 'var(--ml-loss)']
const INPUTS = ICE_CREAM_SALES.map((p) => [scaleTemperature(p.temperature)])
const TARGETS = ICE_CREAM_SALES.map((p) => p.sales)
const FIT_STEPS = 1500
const STEPS_PER_FRAME = 15

const ACTIVATION_OPTIONS: { value: HiddenActivation; label: string }[] = [
  { value: 'linear', label: 'None' },
  { value: 'relu', label: 'ReLU' },
  { value: 'sigmoid', label: 'Sigmoid' },
  { value: 'tanh', label: 'Tanh' },
]

/** Hand-made starting network: three bends in sensible places, not yet fitted. */
function startingNetwork(activation: HiddenActivation): Network {
  const net = createNetwork({ sizes: [1, 3, 1], activation, output: 'linear' }, createRng(1))
  const steepness = [2, 2, 2]
  const bends = [-1.2, 0.4, 1.3]
  const heights = [1, 1, -1]
  for (let k = 0; k < 3; k++) {
    net.params[k] = steepness[k]
    net.params[3 + k] = -steepness[k] * bends[k]
    net.params[6 + k] = heights[k]
  }
  net.params[9] = 2
  return net
}

type Store = { net: Network; trainer: Trainer | null; fitSteps: number }

/** Figure 1: three hidden neurons, one output neuron. Pick the bend and fit the ice-cream bump. */
export default function CurveBuilder() {
  const [store] = useState<Store>(() => ({ net: startingNetwork('relu'), trainer: null, fitSteps: 0 }))
  const runner = useRafRunner(() => {
    if (!store.trainer) return false
    for (let i = 0; i < STEPS_PER_FRAME; i++) trainStep(store.trainer, INPUTS, TARGETS)
    store.fitSteps += STEPS_PER_FRAME
    if (store.fitSteps >= FIT_STEPS) {
      store.trainer = null
      return false
    }
    return true
  })

  const { net } = store
  const { params } = net
  const activation = net.config.activation
  const act = ACTIVATIONS[activation]

  const setActivation = (next: HiddenActivation) => {
    runner.pause()
    store.trainer = null
    store.net = { ...net, config: { ...net.config, activation: next } }
    runner.notify()
  }

  const edit = (index: number, value: number) => {
    runner.pause()
    store.trainer = null
    params[index] = value
    runner.notify()
  }

  const fit = () => {
    store.trainer = createTrainer(store.net, { name: 'adam', lr: 0.05 })
    store.fitSteps = 0
    runner.play()
  }

  const reset = () => {
    runner.pause()
    store.trainer = null
    store.net = startingNetwork(activation)
    runner.notify()
  }

  const neurons = [0, 1, 2].map((k) => {
    const w = params[k]
    const b = params[3 + k]
    return { w, bend: Math.abs(w) > 1e-6 ? -b / w : 0, height: params[6 + k] }
  })
  const baseline = params[9]

  const { loss } = evaluate(net, INPUTS, TARGETS)
  const typicalMissCones = Math.sqrt(2 * loss) * 100

  const temps = d3.range(0, 40.01, 0.4)
  const curve = (fn: (x: number) => number) =>
    temps.map((t) => [t, fn(scaleTemperature(t))] as [number, number])
  const total = curve((x) => {
    let y = baseline
    for (let k = 0; k < 3; k++) y += params[6 + k] * act.f(params[k] * x + params[3 + k])
    return y
  })
  const pieces = [0, 1, 2].map((k) =>
    curve((x) => baseline + params[6 + k] * act.f(params[k] * x + params[3 + k])),
  )

  return (
    <InteractivePanel
      title="Figure 1 · Build a curve from three bent pieces"
      description="Each hidden neuron makes one piece. The output neuron adds the pieces to a baseline. Choose the bend, then move the pieces."
    >
      <div className="grid gap-5">
        <Legend
          items={[
            { label: 'one day of sales', swatch: <circle cx="8" cy="8" r="4.5" fill="var(--foreground)" fillOpacity={0.7} /> },
            { label: 'network’s prediction', swatch: <line x1="1" y1="8" x2="15" y2="8" stroke="var(--ml-decision-boundary)" strokeWidth={3} /> },
            {
              label: 'piece from each hidden neuron (on top of the baseline)',
              swatch: <line x1="1" y1="8" x2="15" y2="8" stroke="var(--ml-support-vector)" strokeWidth={2} strokeDasharray="3 2" />,
            },
          ]}
        />
        <Segmented label="Bend (activation function) in the hidden neurons" value={activation} options={ACTIVATION_OPTIONS} onChange={setActivation} />
        <Plot2D
          xDomain={[0, 40]}
          yDomain={[-1, 10]}
          width={520}
          height={320}
          xLabel="temperature (°C)"
          yLabel="cones sold (hundreds)"
          ariaLabel={`Ice-cream sales against temperature with the network's prediction. Typical miss ${typicalMissCones.toFixed(0)} cones.`}
        >
          {({ x, y }) => {
            const line = d3
              .line<[number, number]>()
              .x((d) => x(d[0]))
              .y((d) => y(Math.max(-3, Math.min(14, d[1]))))
            return (
              <>
                {pieces.map((piece, k) => (
                  <path key={k} d={line(piece) ?? ''} fill="none" stroke={NEURON_COLORS[k]} strokeWidth={1.75} strokeDasharray="5 4" strokeOpacity={0.85} />
                ))}
                <path d={line(total) ?? ''} fill="none" stroke="var(--ml-decision-boundary)" strokeWidth={3} />
                {ICE_CREAM_SALES.map((p, i) => (
                  <circle key={i} cx={x(p.temperature)} cy={y(p.sales)} r={4.5} fill="var(--foreground)" fillOpacity={0.7} />
                ))}
                {neurons.map((n, k) => {
                  const temp = 20 + 10 * n.bend
                  if (temp < 0 || temp > 40) return null
                  return (
                    <path
                      key={k}
                      d={`M${x(temp)},${y(-1)} l-6,-10 l12,0 z`}
                      fill={NEURON_COLORS[k]}
                      aria-hidden
                    />
                  )
                })}
              </>
            )
          }}
        </Plot2D>
        <Readout>
          {activation === 'linear' ? (
            <>
              With no bend, every piece is a straight line, and straight lines add up to one straight line. The network
              misses a typical day by about <strong>{typicalMissCones.toFixed(0)} cones</strong>, and no setting can make it
              rise and then fall.
            </>
          ) : (
            <>
              The {ACTIVATIONS[activation].label} pieces bend at the triangles on the bottom axis. Added together, they miss a
              typical day by about <strong>{typicalMissCones.toFixed(0)} cones</strong>
              {typicalMissCones < 60 ? '. That follows the bump well.' : '.'}
              {store.trainer ? ` Gradient descent is fitting: step ${store.fitSteps} of ${FIT_STEPS}.` : ''}
            </>
          )}
        </Readout>
        <div className="grid gap-4 sm:grid-cols-3">
          {neurons.map((n, k) => (
            <div key={k} className="space-y-3 rounded-lg border p-3" style={{ borderColor: NEURON_COLORS[k] }}>
              <p className="text-sm font-semibold">Hidden neuron {k + 1}</p>
              <ParamSlider
                label="Bend at"
                value={Math.max(-2, Math.min(2, n.bend))}
                min={-2}
                max={2}
                step={0.05}
                format={(v) => `${(20 + 10 * v).toFixed(0)} °C`}
                onChange={(bend) => edit(3 + k, -n.w * bend)}
              />
              <ParamSlider
                label="Size of piece"
                value={Math.max(-6, Math.min(6, n.height))}
                min={-6}
                max={6}
                step={0.1}
                format={(v) => v.toFixed(1)}
                onChange={(height) => edit(6 + k, height)}
              />
            </div>
          ))}
        </div>
        <ParamSlider
          label="Baseline (output bias)"
          value={Math.max(-4, Math.min(8, baseline))}
          min={-4}
          max={8}
          step={0.1}
          format={(v) => v.toFixed(1)}
          onChange={(value) => edit(9, value)}
          className="sm:max-w-xs"
        />
        <div className="flex flex-wrap gap-2">
          <Button onClick={fit} disabled={runner.isPlaying()}>
            Fit for me (gradient descent)
          </Button>
          <Button variant="ghost" onClick={reset}>
            Reset pieces
          </Button>
        </div>
        <TryThis
          goals={[
            {
              id: 'linear',
              label: 'Choose “None” and try to follow the bump. Watch what shape the prediction can take.',
              done: activation === 'linear',
            },
            { id: 'relu', label: 'With ReLU, get the typical miss under 60 cones.', done: activation === 'relu' && typicalMissCones < 60 },
            {
              id: 'smooth',
              label: 'Do the same with Sigmoid or Tanh. How do the pieces look different?',
              done: (activation === 'sigmoid' || activation === 'tanh') && typicalMissCones < 60,
            },
          ]}
        />
      </div>
    </InteractivePanel>
  )
}
