import { useState } from 'react'

import { TryThis } from './kit'
import KnobSliders from './knob-sliders'

import { Playground, Readout } from '@/components/lesson'
import { markerPath, ParamSlider } from '@/components/viz'
import { weightedSum, type PerceptronParams } from '@/lib/ml/perceptron'

type NeuronCalculatorProps = {
  params: PerceptronParams
  onChange: (params: PerceptronParams) => void
}

const fmt = (v: number) => (v < 0 ? `−${Math.abs(v).toFixed(2)}` : v.toFixed(2))

function weightColor(w: number) {
  return w >= 0 ? 'var(--viz-class-b)' : 'var(--viz-class-a)'
}

const level = (v: number) => (v < 0.34 ? 'low' : v < 0.67 ? 'medium' : 'high')

/** One mango goes in, the neuron multiplies, adds, and makes a call. */
export default function NeuronCalculator({ params, onChange }: NeuronCalculatorProps) {
  const [softness, setSoftness] = useState(0.7)
  const [sweetness, setSweetness] = useState(0.65)
  const z = weightedSum(params, softness, sweetness)
  const ripe = z >= 0

  // SVG text is at least 17 units tall: the diagram renders at about 0.69 scale at 360px wide, so 17+ units is 11px or more.
  const edges = [
    { y: 62, w: params.w1, label: 'w₁', labelY: 66 },
    { y: 172, w: params.w2, label: 'w₂', labelY: 182 },
  ]

  return (
    <Playground
      title="One neuron judges one mango"
      description="Set the mango's two measurements, then turn the neuron's three knobs."
      legend={[
        { label: 'positive weight (pushes toward “ripe”)', color: 'var(--viz-class-b)', shape: 'line' },
        { label: 'negative weight (pushes toward “not ripe”)', color: 'var(--viz-class-a)', shape: 'line' },
        { label: 'thicker = bigger weight', color: 'var(--muted-foreground)', shape: 'line' },
      ]}
      readout={
        <Readout>
          <p className="tabular">
            {softness.toFixed(2)} × {fmt(params.w1)} + {sweetness.toFixed(2)} × {fmt(params.w2)} + ({fmt(params.b)}) ={' '}
            {fmt(z)}
          </p>
          <p>
            {ripe
              ? 'The sum is 0 or more, so the step outputs 1: the neuron says “ripe”.'
              : 'The sum is below 0, so the step outputs 0: the neuron says “not ripe”.'}
          </p>
        </Readout>
      }
      controls={
        <>
          <ParamSlider
            label="This mango's softness (x₁)"
            description="0 is rock hard, 1 is very soft."
            value={softness}
            min={0}
            max={1}
            step={0.01}
            valueText={(v) => `${v.toFixed(2)}, ${level(v)} softness`}
            onChange={setSoftness}
          />
          <ParamSlider
            label="This mango's sweetness (x₂)"
            description="0 is sour, 1 is very sweet."
            value={sweetness}
            min={0}
            max={1}
            step={0.01}
            valueText={(v) => `${v.toFixed(2)}, ${level(v)} sweetness`}
            onChange={setSweetness}
          />
          <KnobSliders params={params} onChange={onChange} names={['softness', 'sweetness']} />
        </>
      }
      footer={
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
      }
    >
      <svg
        viewBox="0 0 430 240"
        role="img"
        aria-label={`Neuron diagram. Weighted sum ${fmt(z)}. Output: ${ripe ? 'ripe' : 'not ripe'}.`}
        className="mx-auto block h-auto w-full max-w-xl font-sans"
      >
        {edges.map((edge) => (
          <g key={edge.label}>
            <line
              x1={74}
              y1={edge.y}
              x2={232}
              y2={115}
              stroke={weightColor(edge.w)}
              strokeWidth={1 + Math.abs(edge.w) * 3}
              strokeOpacity={Math.abs(edge.w) < 0.01 ? 0.2 : 0.85}
            />
            <text x={130} y={edge.labelY} textAnchor="middle" className="fill-foreground tabular text-[17px]">
              × {fmt(edge.w)}
            </text>
          </g>
        ))}
        <circle cx={44} cy={62} r={28} fill="var(--muted)" stroke="var(--viz-axis)" />
        <text x={44} y={24} textAnchor="middle" className="fill-muted-foreground text-[17px]">softness</text>
        <text x={44} y={68} textAnchor="middle" className="fill-foreground tabular text-[18px] font-semibold">{softness.toFixed(2)}</text>
        <circle cx={44} cy={172} r={28} fill="var(--muted)" stroke="var(--viz-axis)" />
        <text x={44} y={134} textAnchor="middle" className="fill-muted-foreground text-[17px]">sweetness</text>
        <text x={44} y={178} textAnchor="middle" className="fill-foreground tabular text-[18px] font-semibold">{sweetness.toFixed(2)}</text>

        <line x1={262} y1={208} x2={262} y2={153} stroke="var(--viz-axis)" strokeDasharray="3 3" />
        <text x={262} y={230} textAnchor="middle" className="fill-foreground tabular text-[17px]">+ b = {fmt(params.b)}</text>

        <circle cx={262} cy={115} r={36} fill="var(--card)" stroke="var(--foreground)" strokeWidth={1.5} />
        <text x={262} y={110} textAnchor="middle" className="fill-muted-foreground text-[17px]">sum z</text>
        <text x={262} y={131} textAnchor="middle" className="fill-foreground tabular text-[18px] font-semibold">{fmt(z)}</text>

        <line x1={298} y1={115} x2={318} y2={115} stroke="var(--viz-axis)" />
        <rect x={318} y={92} width={34} height={46} rx={6} fill="var(--card)" stroke="var(--foreground)" strokeWidth={1.5} />
        <path d="M324,128 L335,128 L335,102 L346,102" fill="none" stroke="var(--foreground)" strokeWidth={2} />
        <text x={335} y={160} textAnchor="middle" className="fill-muted-foreground text-[17px]">step</text>
        <line x1={352} y1={115} x2={374} y2={115} stroke="var(--viz-axis)" />
        {ripe ? (
          <path
            transform="translate(390, 115)"
            d={markerPath('triangle', 15)}
            fill="var(--viz-class-b)"
            stroke="var(--background)"
            strokeWidth={1.5}
          />
        ) : (
          <circle cx={390} cy={115} r={13} fill="var(--viz-class-a)" stroke="var(--background)" strokeWidth={1.5} />
        )}
        <text x={390} y={160} textAnchor="middle" className="fill-foreground text-[18px] font-semibold">
          {ripe ? 'ripe' : 'not ripe'}
        </text>
      </svg>
    </Playground>
  )
}
