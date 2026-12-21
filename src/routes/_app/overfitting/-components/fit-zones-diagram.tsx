import * as d3 from 'd3'
import { useId } from 'react'

import { Legend } from '../../train-test-split/-track-kit'

import { ExplainerDiagram } from '@/components/ml-explainer'
import { SMALL_TRAIN_DAYS, TEMP_MAX, TEMP_MIN } from '@/lib/ml/datasets/ice-cream-sales'
import { fitDegree } from '@/lib/ml/overfitting'

const W = 200
const H = 140
const PAD = 10

const PANELS = [
  { degree: 1, title: 'Underfitting', text: 'Too stiff. Misses the rise and the dip, on old and new days alike.' },
  { degree: 3, title: 'About right', text: 'Follows the pattern, lets the noise go.' },
  { degree: 12, title: 'Overfitting', text: 'Bends to touch the dots. Wild between and beyond them.' },
]

function Panel({ degree }: { degree: number }) {
  const clipId = useId()
  const fit = fitDegree(degree)
  const x = d3.scaleLinear().domain([TEMP_MIN, TEMP_MAX]).range([PAD, W - PAD])
  const y = d3.scaleLinear().domain([-40, 420]).range([H - PAD, PAD])
  const path =
    d3.line()(
      d3.range(TEMP_MIN, TEMP_MAX + 0.001, 0.05).map((t) => [x(t), y(Math.max(-200, Math.min(800, fit.predict(t))))] as [number, number]),
    ) ?? ''
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="bg-muted/40 h-auto w-full rounded-md" aria-hidden>
      <defs>
        <clipPath id={clipId}>
          <rect x={0} y={0} width={W} height={H} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <path d={path} fill="none" stroke="var(--ml-regression-line)" strokeWidth={2.5} />
        {SMALL_TRAIN_DAYS.map((day, i) => (
          <circle key={i} cx={x(day.temp)} cy={y(day.sales)} r={3.5} fill="var(--ml-class-0)" />
        ))}
      </g>
    </svg>
  )
}

export default function FitZonesDiagram() {
  return (
    <ExplainerDiagram
      title="Too simple, about right, too flexible"
      caption="The same 15 days, fitted by three curves of different flexibility"
    >
      <div className="space-y-3">
        <Legend
          items={[
            { label: 'Training day', color: 'var(--ml-class-0)', shape: 'circle' },
            { label: 'Model’s curve', color: 'var(--ml-regression-line)', shape: 'line' },
          ]}
        />
        <div className="grid gap-4 sm:grid-cols-3">
          {PANELS.map((panel) => (
            <figure key={panel.degree} className="space-y-2">
              <Panel degree={panel.degree} />
              <figcaption>
                <p className="text-foreground text-sm font-semibold">
                  {panel.title} <span className="text-muted-foreground font-normal">· degree {panel.degree}</span>
                </p>
                <p className="text-muted-foreground text-sm/relaxed">{panel.text}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </ExplainerDiagram>
  )
}
