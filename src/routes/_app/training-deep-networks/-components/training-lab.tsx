import { useId, useState } from 'react'

import LabLossChart from './lab-loss-chart'
import LayerBars from './layer-bars'

import { Playground, Readout, Value } from '@/components/lesson'
import { Button } from '@/components/ui/button'
import { DataPoint, ParamSlider, Plot, StepControls } from '@/components/viz'
import { forward, activationsFor } from '@/lib/ml/nn'
import {
  archiveRun,
  createLab,
  DEFAULT_SETTINGS,
  describeSettings,
  generalizationGap,
  INIT_LABELS,
  LAB_DATA,
  LAB_MAX_STEPS,
  stepLab,
  type Ghost,
  type InitLevel,
  type Lab,
  type LabSettings,
} from '@/lib/ml/training-lab'
import { cn } from '@/lib/utils'
import NetworkDiagram from '@/routes/_app/multilayer-perceptron/-components/network-diagram'
import { decisionGrid, heatmapDataUrl, Segmented, TryThis, useRafRunner, type TryThisGoal } from '@/routes/_app/perceptron/-components/kit'

const DOMAIN: [number, number] = [-1.25, 1.25]
const RESOLUTION = 32
const GRID = decisionGrid(DOMAIN, DOMAIN, RESOLUTION)
const PROBE: [number, number] = [0.45, 0.2]
/** Training steps per animation frame at 1× speed. */
const STEPS_PER_FRAME = 4

export type LabInfo = {
  lab: Lab
  settings: LabSettings
  step: number
  trainLoss: number
  testLoss: number
  gap: number
  trainAccuracy: number
  testAccuracy: number
  ghost: Ghost | null
}

export type LabControls = {
  init?: boolean
  batchNorm?: boolean
  dropout?: boolean
}

type TrainingLabProps = {
  title: string
  description: string
  initial?: Partial<LabSettings>
  /** Which controls the reader sees. Hidden controls keep the value from `initial`. */
  controls: LabControls
  /** Show the test-loss curve (and test accuracy) next to the training loss. */
  showTest?: boolean
  /** Show per-layer gradient and activation bars. */
  showLayerStats?: boolean
  /** Show the network diagram (edge width = weight size). */
  showDiagram?: boolean
  goals: (info: LabInfo) => TryThisGoal[]
}

type Holder = { lab: Lab; ghost: Ghost | null; speed: number }

const sci = (v: number) => (v === 0 ? '0' : v >= 0.01 && v < 1000 ? Number(v.toPrecision(2)).toString() : v.toExponential(0).replace('e+', 'e'))
const percent = (v: number) => `${Math.round(v * 100)}%`

const INIT_OPTIONS: { value: InitLevel; label: string }[] = (['tiny', 'good', 'large'] as const).map((value) => ({
  value,
  label: INIT_LABELS[value],
}))

function Checkbox({
  label,
  description,
  checked,
  onChange,
  className,
}: {
  label: string
  description: string
  checked: boolean
  onChange: (checked: boolean) => void
  className?: string
}) {
  const id = useId()
  return (
    <label htmlFor={id} className={cn('flex min-h-11 cursor-pointer items-start gap-3', className)}>
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        aria-describedby={`${id}-description`}
        className="accent-primary focus-visible:ring-ring/50 mt-0.5 size-5 shrink-0 cursor-pointer outline-none focus-visible:ring-3"
      />
      <span className="flex flex-col gap-0.5">
        <span className="text-sm font-medium">{label}</span>
        <span id={`${id}-description`} className="text-muted-foreground text-xs">
          {description}
        </span>
      </span>
    </label>
  )
}

/** What the starting weights did to the signal, in a sentence. Used before the first step. */
function startSentence(lab: Lab) {
  const { settings, startStats: s, trainLoss } = lab
  const lastActivation = s.activationRms[s.activationRms.length - 1]
  const nearInput = s.gradNorms[0]
  if (settings.batchNorm) {
    return `Batch normalization rescales every hidden layer, so the neuron outputs have a size of about ${sci(lastActivation)} in the last hidden layer, whatever the starting weights are. The first loss is ${trainLoss[0].toFixed(2)}.`
  }
  if (settings.init === 'tiny') {
    return `The starting weights are tiny, so each layer shrinks the signal: the last hidden layer's outputs have a size of only ${sci(lastActivation)}, and the gradient in the layer next to the input is just ${sci(nearInput)}.`
  }
  if (settings.init === 'large') {
    return `The starting weights are large, so each layer blows the signal up: the last hidden layer's outputs have a size of ${sci(lastActivation)}, the gradients are as big as ${sci(Math.max(...s.gradNorms))}, and the first loss is already ${trainLoss[0].toFixed(1)}.`
  }
  return `The starting weights are a sensible size: neuron outputs stay around ${sci(lastActivation)} in the last hidden layer and the gradient next to the input is ${sci(nearInput)}.`
}

/** The whole experiment: train the network, change the knobs, compare with the previous run. */
export default function TrainingLab({ title, description, initial, controls, showTest = false, showLayerStats = false, showDiagram = false, goals }: TrainingLabProps) {
  // The rAF runner captures `tick` once, so the current lab lives in a mutable holder it can always read.
  const [holder] = useState<Holder>(() => ({ lab: createLab({ ...DEFAULT_SETTINGS, ...initial }), ghost: null, speed: 1 }))
  const runner = useRafRunner(() => {
    const { lab, speed } = holder
    stepLab(lab, Math.max(1, Math.round(STEPS_PER_FRAME * speed)))
    return lab.step < LAB_MAX_STEPS
  })

  const lab = holder.lab
  const { settings } = lab
  const { ghost } = holder

  /** Start a new run. The old run (if it got anywhere) stays behind as faded lines. */
  const restart = (next: LabSettings, pause: boolean) => {
    holder.ghost = archiveRun(holder.lab) ?? holder.ghost
    holder.lab = createLab(next)
    if (pause) runner.pause()
    runner.notify()
  }
  const change = (patch: Partial<LabSettings>) => restart({ ...settings, ...patch }, false)

  const trainLoss = lab.trainLoss[lab.step]
  const testLoss = lab.testLoss[lab.step]
  const gap = generalizationGap(lab)
  const finished = lab.step >= LAB_MAX_STEPS

  const info: LabInfo = {
    lab,
    settings,
    step: lab.step,
    trainLoss,
    testLoss,
    gap,
    trainAccuracy: lab.trainAccuracy,
    testAccuracy: lab.testAccuracy,
    ghost,
  }

  // Decision regions and diagram.
  const regions = heatmapDataUrl(forward(lab.net, GRID, { training: false }).output, RESOLUTION, { kind: 'probability', strength: 0.6 })
  const probeActivations = showDiagram ? activationsFor(lab.net, PROBE) : []

  const names = ['Layer 1 · input side', 'Layer 2', 'Layer 3', 'Layer 4 · output']
  const hiddenNames = ['Hidden 1 · input side', 'Hidden 2', 'Hidden 3']
  const gradSummary = names.map((name, i) => `${name}: ${sci(lab.stats.gradNorms[i])} now, ${sci(lab.startStats.gradNorms[i])} at the start`).join('; ')
  const actSummary = hiddenNames.map((name, i) => `${name}: ${sci(lab.stats.activationRms[i])} now, ${sci(lab.startStats.activationRms[i])} at the start`).join('; ')

  let status: string
  if (lab.step === 0) {
    status = ''
  } else if (trainLoss > 0.68 && lab.step >= 100) {
    status = 'The training loss is stuck at about 0.69, the loss of a coin flip. The network has learned nothing.'
  } else if (trainLoss < 0.05) {
    status = `The network fits the training points (${percent(lab.trainAccuracy)} correct).`
  } else if (lab.step >= 300 && trainLoss > 0.2) {
    status = `The loss is falling slowly or has stalled (${percent(lab.trainAccuracy)} of training points correct).`
  } else {
    status = `The loss is still falling (${percent(lab.trainAccuracy)} of training points correct).`
  }

  let gapSentence = ''
  if (showTest && lab.step >= 100) {
    gapSentence =
      gap > 0.5
        ? ` Test loss is ${testLoss.toFixed(2)}, which is ${gap.toFixed(2)} higher than the training loss: the network is memorizing the training points.`
        : gap > 0.2
          ? ` Test loss is ${testLoss.toFixed(2)}, ${gap.toFixed(2)} above the training loss: a moderate gap.`
          : ` Test loss is ${testLoss.toFixed(2)}, close to the training loss (gap ${gap.toFixed(2)}).`
    gapSentence += ` ${percent(lab.testAccuracy)} of test points are classified correctly.`
  }

  const summary = `Step ${lab.step}. Training loss ${trainLoss.toFixed(3)}${showTest ? `, test loss ${testLoss.toFixed(3)}` : ''}.`

  return (
    <Playground
      title={title}
      description={description}
      legend={[
        { label: 'class 0 (training)', color: 'var(--viz-class-a)', shape: 'circle' },
        { label: 'class 1 (training)', color: 'var(--viz-class-b)', shape: 'triangle' },
        ...(showTest ? [{ label: 'hollow = test point', color: 'var(--foreground)', shape: 'ring' as const }] : []),
        { label: 'training loss', color: 'var(--viz-model)', shape: 'line' as const },
        ...(showTest ? [{ label: 'test loss', color: 'var(--viz-error)', shape: 'dashed' as const }] : []),
        ...(ghost ? [{ label: 'faded = previous run', color: 'var(--muted-foreground)', shape: 'line' as const }] : []),
      ]}
      readout={
        <Readout>
          <p>
            {lab.step === 0 ? (
              <>
                {startSentence(lab)} Press Play to train.
              </>
            ) : (
              <>
                Step <Value>{lab.step}</Value>. The training loss is <Value>{trainLoss.toFixed(3)}</Value>. {status}
                {gapSentence}
                {finished ? ' The run is finished.' : ''}
              </>
            )}
            {ghost ? ` The faded lines are the previous run (${ghost.label}).` : ''}
          </p>
        </Readout>
      }
      controls={
        <>
          <StepControls
            className="sm:col-span-2"
            playing={runner.isPlaying()}
            onPlayingChange={(playing) => (playing ? runner.play() : runner.pause())}
            onStep={() => {
              stepLab(lab, 10)
              runner.notify()
            }}
            onReset={() => restart(settings, true)}
            step={lab.step}
            finished={finished}
            speed={holder.speed}
            onSpeedChange={(speed) => {
              holder.speed = speed
              runner.notify()
            }}
          />
          {controls.init ? (
            <Segmented
              label="Starting weights"
              value={settings.init}
              options={INIT_OPTIONS}
              onChange={(init) => change({ init })}
              className="sm:col-span-2"
            />
          ) : null}
          {controls.batchNorm ? (
            <Checkbox
              label="Batch normalization"
              description="Rescale each hidden layer's numbers over the batch before the activation."
              checked={settings.batchNorm}
              onChange={(batchNorm) => change({ batchNorm })}
            />
          ) : null}
          {controls.dropout ? (
            <>
              <Checkbox
                label="Dropout"
                description="While training, switch off a random share of hidden neurons at every step."
                checked={settings.dropoutOn}
                onChange={(dropoutOn) => change({ dropoutOn })}
              />
              <ParamSlider
                label="Dropout rate"
                description={settings.dropoutOn ? 'The share of hidden neurons switched off. Changing it restarts training.' : 'Turn dropout on to use this slider.'}
                value={settings.dropoutRate}
                min={0.1}
                max={0.6}
                step={0.05}
                disabled={!settings.dropoutOn}
                format={(v) => `${Math.round(v * 100)}%`}
                valueText={(v) => `${Math.round(v * 100)} percent of hidden neurons switched off each step`}
                onChange={(dropoutRate) => change({ dropoutRate })}
              />
            </>
          ) : null}
          <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
            <Button variant="outline" onClick={() => change({ seed: settings.seed + 1 })}>
              New random start
            </Button>
            <span className="text-muted-foreground text-xs">Now showing: {describeSettings(settings)}.</span>
          </div>
        </>
      }
      footer={<TryThis goals={goals(info)} />}
    >
      <div className="grid gap-5">
        <div className="grid items-start gap-5 lg:grid-cols-2">
          <div className="min-w-0 space-y-1">
            <p className="text-sm font-medium">What the network has learned (orange = class 1, blue = class 0)</p>
            <Plot
              label={`Decision regions. ${percent(lab.trainAccuracy)} of training points correct${showTest ? `, ${percent(lab.testAccuracy)} of test points correct` : ''}.`}
              xDomain={DOMAIN}
              yDomain={DOMAIN}
              xLabel="x₁"
              yLabel="x₂"
              aspectRatio={1.2}
              maxHeight={340}
            >
              {({ x, y }) => (
                <>
                  <image
                    href={regions}
                    x={x(DOMAIN[0])}
                    y={y(DOMAIN[1])}
                    width={x(DOMAIN[1]) - x(DOMAIN[0])}
                    height={y(DOMAIN[0]) - y(DOMAIN[1])}
                    preserveAspectRatio="none"
                  />
                  {showTest
                    ? LAB_DATA.testPoints.map((p, i) => (
                        <DataPoint
                          key={`test-${i}`}
                          x={p.x}
                          y={p.y}
                          radius={3.5}
                          hollow
                          color={p.label ? 'var(--viz-class-b)' : 'var(--viz-class-a)'}
                          shape={p.label ? 'triangle' : 'circle'}
                        />
                      ))
                    : null}
                  {LAB_DATA.trainPoints.map((p, i) => (
                    <DataPoint
                      key={`train-${i}`}
                      x={p.x}
                      y={p.y}
                      radius={3.5}
                      color={p.label ? 'var(--viz-class-b)' : 'var(--viz-class-a)'}
                      shape={p.label ? 'triangle' : 'circle'}
                    />
                  ))}
                </>
              )}
            </Plot>
          </div>
          <LabLossChart trainLoss={lab.trainLoss} testLoss={lab.testLoss} showTest={showTest} ghost={ghost} summary={summary} />
        </div>
        {showLayerStats ? (
          <div className="grid gap-5 lg:grid-cols-2">
            <LayerBars
              title="Gradient size in each layer"
              help="How hard backpropagation pushes on that layer's weights. Tiny bars mean the layer barely learns."
              names={names}
              start={lab.startStats.gradNorms}
              now={lab.stats.gradNorms}
              color="var(--viz-gradient)"
              minLog={-6}
              maxLog={2}
              summary={gradSummary}
            />
            <LayerBars
              title="Neuron output size in each hidden layer"
              help="Typical size of the numbers leaving the neurons. A healthy network keeps them near 1."
              names={hiddenNames}
              start={lab.startStats.activationRms}
              now={lab.stats.activationRms}
              color="var(--viz-model)"
              minLog={-3}
              maxLog={2}
              summary={actSummary}
            />
          </div>
        ) : null}
        {showDiagram ? (
          <div className="min-w-0 space-y-1">
            <p className="text-sm font-medium">The network itself: thicker line = bigger weight, orange = positive, blue = negative</p>
            <NetworkDiagram net={lab.net} activations={probeActivations} inputLabels={['x₁', 'x₂']} height={250} weightScale={2} />
          </div>
        ) : null}
      </div>
    </Playground>
  )
}
