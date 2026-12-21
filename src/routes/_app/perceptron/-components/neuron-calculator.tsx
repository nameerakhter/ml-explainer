import { useState } from 'react'

import { Legend, ParamSlider, Readout, TryThis } from './kit'
import KnobSliders from './knob-sliders'

import { InteractivePanel } from '@/components/ml-explainer'
import { weightedSum, type PerceptronParams } from '@/lib/ml/perceptron'

type NeuronCalculatorProps = {
  params: PerceptronParams
  onChange: (params: PerceptronParams) => void
}

const fmt = (v: number) => (v < 0 ? `−${Math.abs(v).toFixed(2)}` : v.toFixed(2))

function weightColor(w: number) {
  return w >= 0 ? 'var(--ml-class-1)' : 'var(--ml-class-0)'
}

/** One mango goes in, the neuron multiplies, adds, and makes a call. */
export default function NeuronCalculator({ params, onChange }: NeuronCalculatorProps) {
  const [softness, setSoftness] = useState(0.7)
  const [sweetness, setSweetness] = useState(0.65)
  const z = weightedSum(params, softness, sweetness)
  const ripe = z >= 0

  const edges = [
    { y: 60, w: params.w1, label: 'w₁' },
    { y: 170, w: params.w2, label: 'w₂' },
  ]

  return (
    <InteractivePanel
      title="Figure 1 · One neuron judges one mango"
      description="Set the mango's two measurements, then turn the neuron's three knobs."
    >
      <div className="grid gap-5">
        <Legend
          items={[
            { label: 'positive weight (pushes toward "ripe")', swatch: <line x1="1" y1="8" x2="15" y2="8" stroke="var(--ml-class-1)" strokeWidth={3} /> },
            { label: 'negative weight (pushes toward "not ripe")', swatch: <line x1="1" y1="8" x2="15" y2="8" stroke="var(--ml-class-0)" strokeWidth={3} /> },
            { label: 'thicker = bigger weight', swatch: <line x1="1" y1="8" x2="15" y2="8" stroke="var(--muted-foreground)" strokeWidth={5} /> },
          ]}
        />
        <svg viewBox="0 0 430 230" role="img" aria-label={`Neuron diagram. Weighted sum ${fmt(z)}. Output: ${ripe ? 'ripe' : 'not ripe'}.`} className="mx-auto h-auto w-full max-w-xl">
          {edges.map((edge) => (
            <g key={edge.label}>
              <line
                x1={70}
                y1={edge.y}
                x2={232}
                y2={115}
                stroke={weightColor(edge.w)}
                strokeWidth={1 + Math.abs(edge.w) * 3}
                strokeOpacity={Math.abs(edge.w) < 0.01 ? 0.2 : 0.85}
              />
              <text x={150} y={edge.y < 115 ? edge.y + 24 : edge.y - 16} textAnchor="middle" className="fill-foreground font-mono text-[13px]">
                × {fmt(edge.w)}
              </text>
            </g>
          ))}
          <circle cx={42} cy={60} r={30} fill="var(--muted)" stroke="var(--ml-axis)" />
          <text x={42} y={57} textAnchor="middle" className="fill-muted-foreground text-[10px]">softness</text>
          <text x={42} y={73} textAnchor="middle" className="fill-foreground font-mono text-[14px] font-semibold">{softness.toFixed(2)}</text>
          <circle cx={42} cy={170} r={30} fill="var(--muted)" stroke="var(--ml-axis)" />
          <text x={42} y={167} textAnchor="middle" className="fill-muted-foreground text-[10px]">sweetness</text>
          <text x={42} y={183} textAnchor="middle" className="fill-foreground font-mono text-[14px] font-semibold">{sweetness.toFixed(2)}</text>

          <line x1={262} y1={205} x2={262} y2={150} stroke="var(--ml-axis)" strokeDasharray="3 3" />
          <text x={262} y={222} textAnchor="middle" className="fill-foreground font-mono text-[13px]">+ b = {fmt(params.b)}</text>

          <circle cx={262} cy={115} r={34} fill="var(--card)" stroke="var(--foreground)" strokeWidth={1.5} />
          <text x={262} y={110} textAnchor="middle" className="fill-muted-foreground text-[13px]">sum z</text>
          <text x={262} y={128} textAnchor="middle" className="fill-foreground font-mono text-[14px] font-semibold">{fmt(z)}</text>

          <line x1={296} y1={115} x2={318} y2={115} stroke="var(--ml-axis)" />
          <rect x={318} y={92} width={34} height={46} rx={6} fill="var(--card)" stroke="var(--foreground)" strokeWidth={1.5} />
          <path d="M324,128 L335,128 L335,102 L346,102" fill="none" stroke="var(--foreground)" strokeWidth={2} />
          <text x={335} y={152} textAnchor="middle" className="fill-muted-foreground text-[10px]">step</text>
          <line x1={352} y1={115} x2={374} y2={115} stroke="var(--ml-axis)" />
          {ripe ? (
            <rect x={377} y={102} width={26} height={26} fill="var(--ml-class-1)" stroke="var(--background)" strokeWidth={1.5} />
          ) : (
            <circle cx={390} cy={115} r={13} fill="var(--ml-class-0)" stroke="var(--background)" strokeWidth={1.5} />
          )}
          <text x={390} y={152} textAnchor="middle" className="fill-foreground text-[12px] font-semibold">
            {ripe ? 'ripe' : 'not ripe'}
          </text>
        </svg>

        <Readout>
          <span className="font-mono">
            {softness.toFixed(2)} × {fmt(params.w1)} + {sweetness.toFixed(2)} × {fmt(params.w2)} + ({fmt(params.b)}) = {fmt(z)}
          </span>
          <br />
          {ripe
            ? 'The sum is 0 or more, so the step outputs 1: the neuron says "ripe".'
            : 'The sum is below 0, so the step outputs 0: the neuron says "not ripe".'}
        </Readout>

        <div className="grid gap-4 sm:grid-cols-2">
          <ParamSlider label="This mango's softness (x₁)" value={softness} min={0} max={1} step={0.01} onChange={setSoftness} />
          <ParamSlider label="This mango's sweetness (x₂)" value={sweetness} min={0} max={1} step={0.01} onChange={setSweetness} />
        </div>
        <KnobSliders params={params} onChange={onChange} names={['softness', 'sweetness']} />

        <TryThis
          goals={[
            { id: 'ripe', label: 'Turn the knobs until the neuron calls this mango ripe.', done: ripe },
            {
              id: 'ignore',
              label: 'Make the neuron ignore sweetness completely. (Which knob does that?)',
              done: Math.abs(params.w2) < 0.001,
            },
            {
              id: 'negative',
              label: 'Give sweetness a negative weight. Now more sugar makes the neuron less sure the mango is ripe.',
              done: params.w2 < -0.2,
            },
          ]}
        />
      </div>
    </InteractivePanel>
  )
}
