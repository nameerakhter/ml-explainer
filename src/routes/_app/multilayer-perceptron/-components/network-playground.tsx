import { useState } from 'react'

import NetworkDiagram, { type NeuronRef } from './network-diagram'

import { InteractivePanel } from '@/components/ml-explainer'
import { Button } from '@/components/ui/button'
import { makeCircles, makeSpiral } from '@/lib/ml/datasets/shapes'
import { toInputs, toTargets, type LabeledPoint } from '@/lib/ml/datasets/types'
import { makeXorCloud } from '@/lib/ml/datasets/xor'
import {
  activationsFor,
  createNetwork,
  createTrainer,
  evaluate,
  forward,
  type HiddenActivation,
  type Network,
  type Trainer,
  trainStep,
} from '@/lib/ml/nn'
import { createRng } from '@/lib/ml/random'
import {
  DataPoint,
  decisionGrid,
  heatmapDataUrl,
  Legend,
  LossChart,
  ParamSlider,
  Plot2D,
  Readout,
  Segmented,
  StepControls,
  SWATCH,
  TryThis,
  useRafRunner,
  type TryThisGoal,
} from '@/routes/_app/perceptron/-components/kit'

export type DatasetId = 'xor' | 'circles' | 'spiral'

const DATASETS: Record<DatasetId, { label: string; points: LabeledPoint[] }> = {
  xor: { label: 'XOR', points: makeXorCloud() },
  circles: { label: 'Circle', points: makeCircles() },
  spiral: { label: 'Spiral', points: makeSpiral() },
}
const DATA = Object.fromEntries(
  Object.entries(DATASETS).map(([id, d]) => [id, { inputs: toInputs(d.points), targets: toTargets(d.points) }]),
) as Record<DatasetId, { inputs: [number, number][]; targets: number[] }>

const DOMAIN: [number, number] = [-1.6, 1.6]
const RESOLUTION = 32
const GRID = decisionGrid(DOMAIN, DOMAIN, RESOLUTION)
const MAX_STEPS = 20000

export type PlaygroundConfig = {
  dataset: DatasetId
  hiddenLayers: 1 | 2
  /** Neurons per hidden layer. 0 means no hidden layer at all (a single neuron). */
  neurons: number
  activation: HiddenActivation
  learningRate: number
  seed: number
  stepsPerFrame: number
}

export type PlaygroundInfo = {
  config: PlaygroundConfig
  step: number
  loss: number
  accuracy: number
  /** True once the reader has looked at any single hidden neuron. */
  inspectedNeuron: boolean
}

type NetworkPlaygroundProps = {
  title: string
  description: string
  initial: PlaygroundConfig
  /** Hide the architecture controls (used for the one-neuron figure). */
  lockArchitecture?: boolean
  goals: (info: PlaygroundInfo) => TryThisGoal[]
}

type Store = {
  config: PlaygroundConfig
  net: Network
  trainer: Trainer
  step: number
  history: number[]
  probe: [number, number]
}

function sizesFor(config: PlaygroundConfig) {
  if (config.neurons === 0) return [2, 1]
  return config.hiddenLayers === 2 ? [2, config.neurons, config.neurons, 1] : [2, config.neurons, 1]
}

function build(config: PlaygroundConfig, probe: [number, number] = [-1, 1]): Store {
  const net = createNetwork({ sizes: sizesFor(config), activation: config.activation }, createRng(config.seed))
  const trainer = createTrainer(net, { name: 'sgd', lr: config.learningRate }, config.seed)
  const { inputs, targets } = DATA[config.dataset]
  return { config, net, trainer, step: 0, history: [evaluate(net, inputs, targets).loss], probe }
}

/** Keep at most `max` points so long runs stay cheap to draw. */
function thin(values: number[], max: number) {
  if (values.length <= max) return values
  const stride = values.length / max
  return Array.from({ length: max }, (_, k) => values[Math.floor(k * stride)])
}

const ACTIVATION_OPTIONS: { value: HiddenActivation; label: string }[] = [
  { value: 'tanh', label: 'Tanh' },
  { value: 'relu', label: 'ReLU' },
  { value: 'sigmoid', label: 'Sigmoid' },
]

/** Train a small network in the browser and watch its decision regions, diagram and loss. */
export default function NetworkPlayground({ title, description, initial, lockArchitecture, goals }: NetworkPlaygroundProps) {
  const [store, setStore] = useState<Store>(() => build(initial))
  const [hovered, setHovered] = useState<NeuronRef | null>(null)
  const [pinned, setPinned] = useState<NeuronRef | null>(null)
  const [inspectedNeuron, setInspectedNeuron] = useState(false)

  const runner = useRafRunner(() => {
    const { inputs, targets } = DATA[store.config.dataset]
    let loss = Infinity
    for (let i = 0; i < store.config.stepsPerFrame; i++) {
      loss = trainStep(store.trainer, inputs, targets).loss
      store.step++
      store.history.push(loss)
    }
    // Stop when there is nothing left to watch, so a finished run does not keep the CPU busy.
    return store.step < MAX_STEPS && loss > 0.002
  })

  const { config, net, probe } = store
  const { inputs, targets } = DATA[config.dataset]
  const points = DATASETS[config.dataset].points

  const rebuild = (next: PlaygroundConfig) => {
    runner.pause()
    setHovered(null)
    setPinned(null)
    setStore(build(next, store.probe))
  }
  const update = (patch: Partial<PlaygroundConfig>) => rebuild({ ...config, ...patch })

  const setLearningRate = (learningRate: number) => {
    store.config = { ...config, learningRate }
    store.trainer.optimizer.config = { name: 'sgd', lr: learningRate }
    runner.notify()
  }
  const setSpeed = (stepsPerFrame: number) => {
    store.config = { ...config, stepsPerFrame }
    runner.notify()
  }
  const stepOnce = () => {
    for (let i = 0; i < 10; i++) {
      const { loss } = trainStep(store.trainer, inputs, targets)
      store.step++
      store.history.push(loss)
    }
    runner.notify()
  }
  const setProbe = (next: [number, number]) => {
    store.probe = next
    runner.notify()
  }

  const selected = hovered ?? pinned
  const inspect = (neuron: NeuronRef | null) => {
    setHovered(neuron)
    if (neuron && !inspectedNeuron) setInspectedNeuron(true)
  }
  const toggle = (neuron: NeuronRef) => {
    const same = pinned?.layer === neuron.layer && pinned.unit === neuron.unit
    setPinned(same ? null : neuron)
    if (!inspectedNeuron) setInspectedNeuron(true)
  }

  const { loss, accuracy } = evaluate(net, inputs, targets)
  const gridCache = forward(net, GRID, { training: false })
  const hiddenLayerCount = net.layers.length - 1

  // Main map: the output, or the one hidden neuron being inspected.
  let mainValues: ArrayLike<number> = gridCache.output
  let mainMode: Parameters<typeof heatmapDataUrl>[2] = { kind: 'probability' }
  if (selected && selected.layer >= 1 && selected.layer <= hiddenLayerCount) {
    const layer = gridCache.layers[selected.layer - 1]
    const n = layer.act.length / GRID.length
    mainValues = Array.from({ length: GRID.length }, (_, s) => layer.act[s * n + selected.unit])
    mainMode = { kind: 'signed', scale: config.activation === 'relu' ? 2 : 1, strength: 0.6 }
  }
  const mainImage = heatmapDataUrl(mainValues, RESOLUTION, mainMode)

  const miniMaps: { ref: NeuronRef; url: string }[] = []
  for (let l = 0; l < hiddenLayerCount; l++) {
    const layer = gridCache.layers[l]
    const n = net.layers[l].nOut
    for (let unit = 0; unit < n; unit++) {
      const values = Array.from({ length: GRID.length }, (_, s) => layer.act[s * n + unit])
      miniMaps.push({
        ref: { layer: l + 1, unit },
        url: heatmapDataUrl(values, RESOLUTION, { kind: 'signed', scale: config.activation === 'relu' ? 2 : 1, strength: 0.75 }),
      })
    }
  }

  const probeActivations = activationsFor(net, probe)
  const correct = Math.round(accuracy * inputs.length)
  const start = store.history[0]
  const recent = store.history[Math.max(0, store.history.length - 200)]
  const stalled = store.step > 400 && recent - loss < 0.002
  const solved = accuracy >= 0.99

  const info: PlaygroundInfo = { config, step: store.step, loss, accuracy, inspectedNeuron }

  return (
    <InteractivePanel title={title} description={description}>
      <div className="grid gap-5">
        <Legend
          items={[
            { label: 'class 0 (light off)', swatch: SWATCH.class0 },
            { label: 'class 1 (light on)', swatch: SWATCH.class1 },
            { label: 'region the network calls 1 / 0 (paler = less sure)', swatch: SWATCH.area('var(--ml-class-1)', 0.4) },
            { label: 'positive / negative weight or activation', swatch: <><rect x="1" y="3" width="7" height="10" fill="var(--ml-class-1)" /><rect x="8" y="3" width="7" height="10" fill="var(--ml-class-0)" /></> },
            { label: 'probe point (drives the diagram)', swatch: <path d="M8,2 L14,8 L8,14 L2,8 z" fill="var(--ml-margin)" stroke="var(--foreground)" /> },
          ]}
        />
        <div className="grid items-start gap-5 lg:grid-cols-2">
          <div className="space-y-2">
            <p className="text-muted-foreground text-xs font-medium">
              {selected && selected.layer >= 1
                ? `Showing hidden neuron ${selected.unit + 1}${hiddenLayerCount > 1 ? ` of layer ${selected.layer}` : ''}: red where it is positive, blue where negative.`
                : 'Decision regions. Tap the map to move the probe point.'}
            </p>
            <Plot2D xDomain={DOMAIN} yDomain={DOMAIN} xLabel="x₁ (switch A)" yLabel="x₂ (switch B)" ariaLabel={`Decision regions. ${correct} of ${inputs.length} points correct.`}>
              {({ x, y }) => (
                <>
                  <image
                    href={mainImage}
                    x={x(DOMAIN[0])}
                    y={y(DOMAIN[1])}
                    width={x(DOMAIN[1]) - x(DOMAIN[0])}
                    height={y(DOMAIN[0]) - y(DOMAIN[1])}
                    preserveAspectRatio="none"
                  />
                  {points.map((p, i) => (
                    <DataPoint key={i} cx={x(p.x)} cy={y(p.y)} label={p.label} size={4.5} />
                  ))}
                  <path
                    d={`M${x(probe[0])},${y(probe[1]) - 9} l9,9 l-9,9 l-9,-9 z`}
                    fill="var(--ml-margin)"
                    stroke="var(--foreground)"
                    strokeWidth={1.5}
                  />
                  <rect
                    x={x(DOMAIN[0])}
                    y={y(DOMAIN[1])}
                    width={x(DOMAIN[1]) - x(DOMAIN[0])}
                    height={y(DOMAIN[0]) - y(DOMAIN[1])}
                    fill="transparent"
                    className="cursor-crosshair"
                    onPointerDown={(event) => {
                      const svg = event.currentTarget.ownerSVGElement
                      const ctm = svg?.getScreenCTM()
                      if (!svg || !ctm) return
                      const pt = new DOMPoint(event.clientX, event.clientY).matrixTransform(ctm.inverse())
                      setProbe([x.invert(pt.x), y.invert(pt.y)])
                    }}
                  />
                </>
              )}
            </Plot2D>
          </div>
          <div className="grid gap-3">
            <NetworkDiagram
              net={net}
              activations={probeActivations}
              inputLabels={['x₁', 'x₂']}
              selected={selected}
              onHover={inspect}
              onToggle={toggle}
            />
            {miniMaps.length > 0 ? (
              <div className="space-y-1.5">
                <p className="text-muted-foreground text-xs font-medium">What each hidden neuron sees (tap one to enlarge it)</p>
                <div className="flex flex-wrap gap-1.5">
                  {miniMaps.map(({ ref, url }) => {
                    const isSelected = selected?.layer === ref.layer && selected.unit === ref.unit
                    return (
                      <button
                        key={`${ref.layer}-${ref.unit}`}
                        type="button"
                        aria-pressed={isSelected}
                        aria-label={`Hidden neuron ${ref.unit + 1}${hiddenLayerCount > 1 ? ` in layer ${ref.layer}` : ''}`}
                        onClick={() => toggle(ref)}
                        onPointerEnter={() => inspect(ref)}
                        onPointerLeave={() => inspect(null)}
                        className={`bg-card size-11 cursor-pointer overflow-hidden rounded-md border-2 ${isSelected ? 'border-ml-margin' : 'border-border'}`}
                      >
                        <img src={url} alt="" className="size-full" />
                      </button>
                    )
                  })}
                </div>
              </div>
            ) : null}
            <LossChart
              ariaLabel={`Training loss over ${store.step} steps`}
              series={[{ id: 'loss', label: 'loss', color: 'var(--ml-loss)', values: thin(store.history, 300) }]}
              xLabel={`training steps (0 → ${store.step})`}
              yLabel="loss (log loss)"
              yMax={Math.max(0.8, start)}
              height={130}
            />
          </div>
        </div>

        <Readout>
          <p className="mb-1 font-semibold">About this training run</p>
          {store.step === 0 ? (
            <>
              The network starts with random weights, so its answers are close to a coin flip (loss {loss.toFixed(2)}).
              Press Play to start gradient descent.
            </>
          ) : (
            <>
              Step {store.step}. The loss is {loss.toFixed(3)} (it started at {start.toFixed(2)}). The network classifies{' '}
              {correct} of {inputs.length} points correctly.{' '}
              {solved
                ? 'Solved: every point is on the correct side.'
                : stalled
                  ? config.neurons === 0
                    ? 'The loss has stopped falling. With no hidden layer the network can only draw one straight line, so it is stuck.'
                    : 'The loss has almost stopped falling. The network may be stuck in a poor solution. Try “New random start” or more neurons.'
                  : 'The loss is still falling.'}
            </>
          )}{' '}
          The probe point ({probe[0].toFixed(1)}, {probe[1].toFixed(1)}) gets{' '}
          {(probeActivations[probeActivations.length - 1][0] * 100).toFixed(0)}% for class 1.
        </Readout>

        <StepControls playing={runner.isPlaying()} onToggle={runner.toggle} onStep={stepOnce} stepLabel="10 steps" onReset={() => rebuild(config)} />

        <div className="grid gap-4 md:grid-cols-2">
          {!lockArchitecture ? (
            <>
              <Segmented
                label="Data"
                value={config.dataset}
                options={(Object.keys(DATASETS) as DatasetId[]).map((id) => ({ value: id, label: DATASETS[id].label }))}
                onChange={(dataset) => update({ dataset })}
              />
              <Segmented label="Activation" value={config.activation} options={ACTIVATION_OPTIONS} onChange={(activation) => update({ activation })} />
              <ParamSlider
                label="Neurons per hidden layer"
                value={config.neurons}
                min={0}
                max={8}
                step={1}
                format={(v) => (v === 0 ? '0 (no hidden layer)' : v.toFixed(0))}
                onChange={(neurons) => update({ neurons })}
              />
              <Segmented
                label="Hidden layers"
                value={String(config.hiddenLayers) as '1' | '2'}
                options={[
                  { value: '1', label: '1' },
                  { value: '2', label: '2' },
                ]}
                onChange={(value) => update({ hiddenLayers: value === '2' ? 2 : 1, neurons: Math.max(1, config.neurons) })}
              />
            </>
          ) : null}
          <ParamSlider label="Learning rate" value={config.learningRate} min={0.05} max={3} step={0.05} onChange={setLearningRate} />
          <ParamSlider label="Speed (steps per frame)" value={config.stepsPerFrame} min={1} max={20} step={1} format={(v) => v.toFixed(0)} onChange={setSpeed} />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => update({ seed: config.seed + 1 })}>
            New random start
          </Button>
          {(
            [
              [-1, -1],
              [-1, 1],
              [1, -1],
              [1, 1],
            ] as [number, number][]
          ).map((corner) => (
            <Button key={corner.join()} variant="ghost" size="sm" onClick={() => setProbe(corner)}>
              Probe ({corner[0]}, {corner[1]})
            </Button>
          ))}
        </div>
        <TryThis goals={goals(info)} />
      </div>
    </InteractivePanel>
  )
}
