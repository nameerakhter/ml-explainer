import { useState } from 'react'

import NetworkDiagram, { type NeuronRef } from './network-diagram'

import { Playground, Readout, Value } from '@/components/lesson'
import { Button } from '@/components/ui/button'
import { LossChart, markerPath, ParamSlider, Plot, StepControls, DataPoint } from '@/components/viz'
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
// Live training canvas: a PNG heatmap redraws far faster per frame than the shared SVG `Heatmap2D`.
import { decisionGrid, heatmapDataUrl, Segmented, TryThis, useRafRunner, type TryThisGoal } from '@/routes/_app/perceptron/-components/kit'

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
const LOSS_FLOOR = 0.002

export type PlaygroundConfig = {
  dataset: DatasetId
  hiddenLayers: 1 | 2
  /** Neurons per hidden layer. 0 means no hidden layer at all (a single neuron). */
  neurons: number
  activation: HiddenActivation
  learningRate: number
  seed: number
  /** Speed multiplier from the playback controls: 0.5, 1, 2 or 4. */
  speed: number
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
  /** Hide the architecture controls (used for the one-neuron playground). */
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

/** Training steps per animation frame at 1× speed. */
const STEPS_PER_FRAME = 2
const stepsPerFrame = (speed: number) => Math.max(1, Math.round(STEPS_PER_FRAME * speed))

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

const PROBE_CORNERS: [number, number][] = [
  [-1, -1],
  [-1, 1],
  [1, -1],
  [1, 1],
]

/** Train a small network in the browser and watch its decision regions, diagram and loss. */
export default function NetworkPlayground({ title, description, initial, lockArchitecture, goals }: NetworkPlaygroundProps) {
  // The rAF runner captures `tick` once, so the current store lives in a mutable holder it can always read.
  const [holder] = useState(() => ({ store: build(initial) }))
  const store = holder.store
  const [hovered, setHovered] = useState<NeuronRef | null>(null)
  const [pinned, setPinned] = useState<NeuronRef | null>(null)
  const [inspectedNeuron, setInspectedNeuron] = useState(false)

  const runner = useRafRunner(() => {
    const store = holder.store
    const { inputs, targets } = DATA[store.config.dataset]
    let loss = Infinity
    for (let i = 0; i < stepsPerFrame(store.config.speed); i++) {
      loss = trainStep(store.trainer, inputs, targets).loss
      store.step++
      store.history.push(loss)
    }
    // Stop when there is nothing left to watch, so a finished run does not keep the CPU busy.
    return store.step < MAX_STEPS && loss > LOSS_FLOOR
  })

  const { config, net, probe } = store
  const { inputs, targets } = DATA[config.dataset]
  const points = DATASETS[config.dataset].points

  const rebuild = (next: PlaygroundConfig) => {
    runner.pause()
    setHovered(null)
    setPinned(null)
    holder.store = build(next, store.probe)
    runner.notify()
  }
  const update = (patch: Partial<PlaygroundConfig>) => rebuild({ ...config, ...patch })

  const setLearningRate = (learningRate: number) => {
    store.config = { ...config, learningRate }
    store.trainer.optimizer.config = { name: 'sgd', lr: learningRate }
    runner.notify()
  }
  const setSpeed = (speed: number) => {
    store.config = { ...config, speed }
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
  const probePercent = (probeActivations[probeActivations.length - 1][0] * 100).toFixed(0)
  const correct = Math.round(accuracy * inputs.length)
  const start = store.history[0]
  const recent = store.history[Math.max(0, store.history.length - 200)]
  const stalled = store.step > 400 && recent - loss < 0.002
  const solved = accuracy >= 0.99
  const finished = store.step >= MAX_STEPS || loss <= LOSS_FLOOR

  const info: PlaygroundInfo = { config, step: store.step, loss, accuracy, inspectedNeuron }

  return (
    <Playground
      title={title}
      description={`${description} Step runs 10 training steps at once.`}
      legend={[
        { label: 'class 0 (light off)', color: 'var(--viz-class-a)', shape: 'circle' },
        { label: 'class 1 (light on)', color: 'var(--viz-class-b)', shape: 'triangle' },
        { label: 'orange region: network says on', color: 'var(--viz-class-b)', shape: 'area' },
        { label: 'blue region: network says off (paler = less sure)', color: 'var(--viz-class-a)', shape: 'area' },
        { label: 'positive weight or activation', color: 'var(--viz-class-b)', shape: 'line' },
        { label: 'negative weight or activation', color: 'var(--viz-class-a)', shape: 'line' },
        { label: 'probe point (drives the diagram)', color: 'var(--viz-highlight)', shape: 'diamond' },
      ]}
      readout={
        <Readout>
          <p>
            {store.step === 0 ? (
              <>
                The network starts with random weights, so its answers are close to a coin flip (loss{' '}
                <Value>{loss.toFixed(2)}</Value>). Press Play to start gradient descent.
              </>
            ) : (
              <>
                Step <Value>{store.step}</Value>. The loss is <Value>{loss.toFixed(3)}</Value> (it started at{' '}
                <Value>{start.toFixed(2)}</Value>). The network classifies{' '}
                <Value>
                  {correct} of {inputs.length}
                </Value>{' '}
                points correctly.{' '}
                {solved
                  ? 'Solved: every point is on the correct side.'
                  : stalled
                    ? config.neurons === 0
                      ? 'The loss has stopped falling. With no hidden layer the network can only draw one straight line, so it is stuck.'
                      : 'The loss has almost stopped falling. The network may be stuck in a poor solution. Try “New random start” or more neurons.'
                    : 'The loss is still falling.'}
              </>
            )}{' '}
            The probe point ({probe[0].toFixed(1)}, {probe[1].toFixed(1)}) gets <Value>{probePercent}%</Value> for class 1.
          </p>
        </Readout>
      }
      controls={
        <>
          <StepControls
            className="sm:col-span-2"
            playing={runner.isPlaying()}
            onPlayingChange={(playing) => (playing ? runner.play() : runner.pause())}
            onStep={stepOnce}
            onReset={() => rebuild(config)}
            step={store.step}
            finished={finished}
            speed={config.speed}
            onSpeedChange={setSpeed}
          />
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
                description="More neurons draw more lines. Changing this restarts training."
                value={config.neurons}
                min={0}
                max={8}
                step={1}
                format={(v) => (v === 0 ? '0 (none)' : v.toFixed(0))}
                valueText={(v) => (v === 0 ? 'no hidden layer, a single neuron' : `${v} neurons in each hidden layer`)}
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
          <ParamSlider
            label="Learning rate"
            description="The size of each downhill step. It applies from the next step on."
            value={config.learningRate}
            min={0.05}
            max={3}
            step={0.05}
            valueText={(v) => `${v.toFixed(2)}, ${v < 0.3 ? 'small steps' : v < 1.5 ? 'medium steps' : 'big steps'}`}
            onChange={setLearningRate}
          />
          <div className="flex flex-wrap items-end gap-2 sm:col-span-2">
            <Button variant="outline" onClick={() => update({ seed: config.seed + 1 })}>
              New random start
            </Button>
            {PROBE_CORNERS.map((corner) => (
              <Button key={corner.join()} variant="ghost" size="sm" onClick={() => setProbe(corner)}>
                Probe ({corner[0]}, {corner[1]})
              </Button>
            ))}
          </div>
        </>
      }
      footer={<TryThis goals={goals(info)} />}
    >
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <p className="text-muted-foreground text-xs font-medium">
            {selected && selected.layer >= 1
              ? `Showing hidden neuron ${selected.unit + 1}${hiddenLayerCount > 1 ? ` of layer ${selected.layer}` : ''}: orange where it is positive, blue where negative.`
              : 'Decision regions. Tap the map to move the probe point.'}
          </p>
          <Plot
            label={`Decision regions. ${correct} of ${inputs.length} points correct.`}
            xDomain={DOMAIN}
            yDomain={DOMAIN}
            xLabel="x₁ (switch A)"
            yLabel="x₂ (switch B)"
            aspectRatio={1.1}
          >
            {({ x, y, toData }) => (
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
                  <DataPoint
                    key={i}
                    x={p.x}
                    y={p.y}
                    radius={4.5}
                    color={p.label ? 'var(--viz-class-b)' : 'var(--viz-class-a)'}
                    shape={p.label ? 'triangle' : 'circle'}
                  />
                ))}
                <path
                  d={markerPath('diamond', 9)}
                  transform={`translate(${x(probe[0])}, ${y(probe[1])})`}
                  fill="var(--viz-highlight)"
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
                    const point = toData(event.clientX, event.clientY)
                    setProbe([point.x, point.y])
                  }}
                />
              </>
            )}
          </Plot>
        </div>
        <div className="grid min-w-0 gap-3">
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
                      className={`bg-card size-11 cursor-pointer overflow-hidden rounded-md border-2 ${isSelected ? 'border-viz-highlight' : 'border-border'}`}
                    >
                      <img src={url} alt="" className="size-full" />
                    </button>
                  )
                })}
              </div>
            </div>
          ) : null}
          <LossChart
            label="Training loss (log loss)"
            values={thin(store.history, 300)}
            yDomain={[0, Math.max(0.8, start)]}
          />
        </div>
      </div>
    </Playground>
  )
}
