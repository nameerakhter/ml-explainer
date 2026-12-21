import { useState } from 'react'

import { Playground, Readout } from '@/components/lesson'
import { Checkbox } from '@/components/ui/checkbox'
import { ParamSlider, Plot, PlotFunction } from '@/components/viz'
import { ACTIVATIONS, type ActivationName } from '@/lib/ml/activations'
import { Segmented, TryThis } from '@/routes/_app/perceptron/-components/kit'

type GalleryName = Exclude<ActivationName, 'linear'>

const OPTIONS: { value: GalleryName; label: string }[] = [
  { value: 'step', label: 'Step' },
  { value: 'sigmoid', label: 'Sigmoid' },
  { value: 'tanh', label: 'Tanh' },
  { value: 'relu', label: 'ReLU' },
  { value: 'gelu', label: 'GELU' },
]

const NOTES: Record<GalleryName, string> = {
  step: 'Outputs only 0 or 1. Flat everywhere, so its slope is 0: gradient descent gets no hint which way to move.',
  sigmoid: 'Squashes any number into 0…1, like a probability. Flattens out at both ends.',
  tanh: 'Like sigmoid, but from −1 to 1 and centred on 0. Its steepest slope is 1 (sigmoid’s is 0.25).',
  relu: 'Zero for negative inputs, the input itself for positive ones. Cheap to compute and never flattens on the right.',
  gelu: 'A smooth ReLU: it lets small negative numbers leak through a little. Used in transformers such as GPT and BERT.',
}

const fmt = (v: number) => (v < 0 ? `−${Math.abs(v).toFixed(3)}` : v.toFixed(3))

/** One activation at a time, with its slope. */
export default function ActivationGallery() {
  const [name, setName] = useState<GalleryName>('sigmoid')
  const [z, setZ] = useState(1.5)
  const [showSlope, setShowSlope] = useState(true)
  const [visited, setVisited] = useState<ReadonlySet<GalleryName>>(() => new Set(['sigmoid']))
  const act = ACTIVATIONS[name]
  const value = act.f(z)
  const slope = act.df(z)

  return (
    <Playground
      title="Five bends and their slopes"
      description="Pick a function. Slide the input z to read its output and its slope at that point."
      onReset={() => {
        setName('sigmoid')
        setZ(1.5)
        setShowSlope(true)
      }}
      legend={[
        { label: 'output f(z)', color: 'var(--viz-model)', shape: 'line' },
        { label: 'slope f′(z)', color: 'var(--viz-gradient)', shape: 'dashed' },
        { label: 'your input z', color: 'var(--viz-highlight)', shape: 'circle' },
      ]}
      readout={
        <Readout>
          <p className="tabular">
            {act.label}({z.toFixed(2)}) = {fmt(value)} · slope = {fmt(slope)}
          </p>
          <p>
            {NOTES[name]}
            {name !== 'step' && name !== 'relu' && Math.abs(slope) < 0.01
              ? ' Here the curve is almost flat, so a small nudge to z barely changes the output.'
              : ''}
            {name === 'relu' && z < 0 ? ' Here the input is negative, so ReLU outputs 0 and its slope is 0.' : ''}
          </p>
        </Readout>
      }
      controls={
        <>
          <Segmented
            className="sm:col-span-2"
            label="Activation function"
            value={name}
            options={OPTIONS}
            onChange={(next) => {
              setName(next)
              setVisited(new Set([...visited, next]))
            }}
          />
          <ParamSlider
            label="Input z"
            value={z}
            min={-5}
            max={5}
            step={0.05}
            description="The sum that goes into the activation function."
            valueText={(v) => `z is ${v.toFixed(2)}, output ${act.f(v).toFixed(3)}, slope ${act.df(v).toFixed(3)}`}
            onChange={setZ}
          />
          <label className="flex items-center gap-2 self-end text-sm">
            <Checkbox checked={showSlope} onCheckedChange={(checked) => setShowSlope(checked === true)} />
            Show the slope (the derivative)
          </label>
        </>
      }
      footer={
        <TryThis
          goals={[
            {
              id: 'flat',
              label: 'Find a z where sigmoid’s slope is below 0.01. The curve is “saturated” there.',
              done: name === 'sigmoid' && slope < 0.01,
            },
            { id: 'relu-off', label: 'Find where ReLU’s slope is exactly 0.', done: name === 'relu' && z < 0 },
            {
              id: 'all',
              label: 'Visit all five functions. Which ones have slope 0 somewhere?',
              done: visited.size === OPTIONS.length,
            },
          ]}
        />
      }
    >
      <Plot
        xDomain={[-5, 5]}
        yDomain={[-1.5, 3]}
        xLabel="input z"
        yLabel="output"
        label={`${act.label} function. At z = ${z.toFixed(2)} the output is ${value.toFixed(3)} and the slope is ${slope.toFixed(3)}.`}
      >
        {({ x, y }) => (
          <>
            <line x1={x(-5)} x2={x(5)} y1={y(0)} y2={y(0)} stroke="var(--viz-axis)" strokeOpacity={0.6} />
            <line x1={x(0)} x2={x(0)} y1={y(-1.5)} y2={y(3)} stroke="var(--viz-axis)" strokeOpacity={0.6} />
            {showSlope ? <PlotFunction fn={act.df} color="var(--viz-gradient)" strokeWidth={2} dashed samples={250} /> : null}
            {name === 'step' ? (
              <>
                <PlotFunction fn={() => 0} domain={[-5, 0]} color="var(--viz-model)" strokeWidth={3} />
                <PlotFunction fn={() => 1} domain={[0, 5]} color="var(--viz-model)" strokeWidth={3} />
              </>
            ) : (
              <PlotFunction fn={act.f} color="var(--viz-model)" strokeWidth={3} samples={250} />
            )}
            {showSlope && name !== 'step' ? (
              <line
                x1={x(z - 0.8)}
                x2={x(z + 0.8)}
                y1={y(value - 0.8 * slope)}
                y2={y(value + 0.8 * slope)}
                stroke="var(--foreground)"
                strokeWidth={1.5}
              />
            ) : null}
            <circle cx={x(z)} cy={y(value)} r={6} fill="var(--viz-highlight)" stroke="var(--foreground)" strokeWidth={1.5} />
          </>
        )}
      </Plot>
    </Playground>
  )
}
