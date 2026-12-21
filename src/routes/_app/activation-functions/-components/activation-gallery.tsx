import * as d3 from 'd3'
import { useState } from 'react'

import { InteractivePanel } from '@/components/ml-explainer'
import { Checkbox } from '@/components/ui/checkbox'
import { ACTIVATIONS, type ActivationName } from '@/lib/ml/activations'
import {
  Legend,
  ParamSlider,
  Plot2D,
  Readout,
  Segmented,
  TryThis,
} from '@/routes/_app/perceptron/-components/kit'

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

/** Figure 2: one activation at a time, with its slope. */
export default function ActivationGallery() {
  const [name, setName] = useState<GalleryName>('sigmoid')
  const [z, setZ] = useState(1.5)
  const [showSlope, setShowSlope] = useState(true)
  const [visited, setVisited] = useState<ReadonlySet<GalleryName>>(() => new Set(['sigmoid']))
  const act = ACTIVATIONS[name]
  const value = act.f(z)
  const slope = act.df(z)

  const zs = d3.range(-5, 5.001, 0.02)

  return (
    <InteractivePanel
      title="Figure 2 · Five bends and their slopes"
      description="Pick a function. Slide the input z to read its output and its slope at that point."
    >
      <div className="grid gap-5">
        <Segmented
          label="Activation function"
          value={name}
          options={OPTIONS}
          onChange={(next) => {
            setName(next)
            setVisited(new Set([...visited, next]))
          }}
        />
        <Legend
          items={[
            { label: 'output f(z)', swatch: <line x1="1" y1="8" x2="15" y2="8" stroke="var(--ml-decision-boundary)" strokeWidth={3} /> },
            { label: 'slope f′(z)', swatch: <line x1="1" y1="8" x2="15" y2="8" stroke="var(--ml-loss)" strokeWidth={2} strokeDasharray="4 3" /> },
            { label: 'your input z', swatch: <circle cx="8" cy="8" r="5" fill="var(--ml-margin)" stroke="var(--foreground)" /> },
          ]}
        />
        <Plot2D xDomain={[-5, 5]} yDomain={[-1.5, 3]} width={520} height={300} xLabel="input z" yLabel="output" ariaLabel={`${act.label} function. At z = ${z.toFixed(2)} the output is ${value.toFixed(3)} and the slope is ${slope.toFixed(3)}.`}>
          {({ x, y }) => {
            const line = d3
              .line<number>()
              .x((v) => x(v))
            const fPath = name === 'step'
              ? `M${x(-5)},${y(0)} L${x(0)},${y(0)} M${x(0)},${y(1)} L${x(5)},${y(1)}`
              : (line.y((v) => y(act.f(v)))(zs) ?? '')
            const dfPath = name === 'step'
              ? `M${x(-5)},${y(0)} L${x(5)},${y(0)}`
              : (line.y((v) => y(act.df(v)))(zs) ?? '')
            return (
              <>
                <line x1={x(-5)} x2={x(5)} y1={y(0)} y2={y(0)} stroke="var(--ml-axis)" strokeOpacity={0.6} />
                <line x1={x(0)} x2={x(0)} y1={y(-1.5)} y2={y(3)} stroke="var(--ml-axis)" strokeOpacity={0.6} />
                {showSlope ? <path d={dfPath} fill="none" stroke="var(--ml-loss)" strokeWidth={2} strokeDasharray="6 4" /> : null}
                <path d={fPath} fill="none" stroke="var(--ml-decision-boundary)" strokeWidth={3} />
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
                <circle cx={x(z)} cy={y(value)} r={6} fill="var(--ml-margin)" stroke="var(--foreground)" strokeWidth={1.5} />
              </>
            )
          }}
        </Plot2D>
        <ParamSlider label="Input z" value={z} min={-5} max={5} step={0.05} onChange={setZ} />
        <label className="flex items-center gap-2 text-sm">
          <Checkbox checked={showSlope} onCheckedChange={(checked) => setShowSlope(checked === true)} />
          Show the slope (the derivative)
        </label>
        <Readout>
          <span className="font-mono">
            {act.label}({z.toFixed(2)}) = {fmt(value)} · slope = {fmt(slope)}
          </span>
          <br />
          {NOTES[name]}
          {name !== 'step' && name !== 'relu' && Math.abs(slope) < 0.01
            ? ' Here the curve is almost flat, so a small nudge to z barely changes the output.'
            : ''}
          {name === 'relu' && z < 0 ? ' Here the input is negative, so ReLU outputs 0 and its slope is 0.' : ''}
        </Readout>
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
      </div>
    </InteractivePanel>
  )
}
