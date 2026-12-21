import * as d3 from 'd3'
import { useId, useState } from 'react'

import { Axes, LabeledSlider, Legend, Num, Readout, TryThis, useChartWidth } from '../../train-test-split/-track-kit'

import { InteractivePanel } from '@/components/ml-explainer'
import { TEMP_MAX, TEMP_MIN, trueSales } from '@/lib/ml/datasets/ice-cream-sales'
import { DAY_COUNTS, fitWithMoreDays, MAX_DEGREE } from '@/lib/ml/overfitting'

const HEIGHT = 260
const MARGIN = { top: 24, right: 16, bottom: 44, left: 44 }

export default function MoreDaysExplorer() {
  const clipId = useId()
  const [ref, width] = useChartWidth()
  const [index, setIndex] = useState(0)
  const [maxIndex, setMaxIndex] = useState(0)
  const dayCount = DAY_COUNTS[index]
  const { train, fit } = fitWithMoreDays(dayCount)
  const first = fitWithMoreDays(DAY_COUNTS[0]).fit
  const firstBelow50 = DAY_COUNTS.findIndex((count) => fitWithMoreDays(count).fit.testMiss < 50)

  const x = d3.scaleLinear().domain([TEMP_MIN, TEMP_MAX]).range([MARGIN.left, width - MARGIN.right])
  const y = d3.scaleLinear().domain([-40, 420]).range([HEIGHT - MARGIN.bottom, MARGIN.top])
  const curve = (predict: (t: number) => number) =>
    d3.line()(
      d3.range(TEMP_MIN, TEMP_MAX + 0.001, 0.05).map((t) => [x(t), y(Math.max(-200, Math.min(800, predict(t))))] as [number, number]),
    ) ?? ''

  function change(value: number) {
    setIndex(value)
    setMaxIndex((m) => Math.max(m, value))
  }

  return (
    <InteractivePanel
      title="Same wiggly curve, more days"
      description={`The degree stays at ${MAX_DEGREE}, the bendiest curve from above. Each bigger notebook keeps the first 15 days and adds new ones.`}
    >
      <div className="grid gap-4">
        <Legend
          items={[
            { label: 'Training days', color: 'var(--ml-class-0)', shape: 'circle' },
            { label: `Degree-${MAX_DEGREE} curve`, color: 'var(--ml-regression-line)', shape: 'line' },
            { label: 'Hidden true pattern', color: 'var(--ml-axis)', shape: 'dashed' },
          ]}
        />
        <div ref={ref} className="min-w-0 overflow-hidden">
          <svg width={width} height={HEIGHT} role="img" aria-label={`Degree ${MAX_DEGREE} curve trained on ${dayCount} days`}>
            <defs>
              <clipPath id={clipId}>
                <rect x={MARGIN.left} y={MARGIN.top} width={width - MARGIN.left - MARGIN.right} height={HEIGHT - MARGIN.top - MARGIN.bottom} />
              </clipPath>
            </defs>
            <Axes x={x} y={y} xLabel="Temperature (°C)" yLabel="Cups sold" yTicks={[0, 100, 200, 300, 400]} />
            <g clipPath={`url(#${clipId})`}>
              <path d={curve(trueSales)} fill="none" stroke="var(--ml-axis)" strokeWidth={1.5} strokeDasharray="5 4" />
              {train.map((day, i) => (
                <circle key={i} cx={x(day.temp)} cy={y(day.sales)} r={dayCount > 60 ? 3 : 4.5} fill="var(--ml-class-0)" opacity={0.75} />
              ))}
              <path d={curve(fit.predict)} fill="none" stroke="var(--ml-regression-line)" strokeWidth={2.5} />
            </g>
          </svg>
        </div>

        <div className="space-y-1">
          <LabeledSlider
            label={
              <>
                Days in the notebook: <Num>{dayCount}</Num>
              </>
            }
            min={0}
            max={DAY_COUNTS.length - 1}
            value={index}
            onChange={change}
            valueText={(v) => `${DAY_COUNTS[v]} days`}
          />
          <div className="text-muted-foreground flex justify-between text-xs" aria-hidden>
            {DAY_COUNTS.map((count) => (
              <span key={count}>{count}</span>
            ))}
          </div>
        </div>

        <Readout>
          With <Num>{dayCount}</Num> training days, the degree-{MAX_DEGREE} curve misses future days by{' '}
          <Num>{fit.testMiss.toFixed(0)} cups</Num>
          {index === 0
            ? '. It has 13 knobs and only 15 days to pin them down, so it uses the spare knobs to chase noise.'
            : `, down from ${first.testMiss.toFixed(0)} with 15 days. More days pin the knobs down, and the wiggles calm down.`}
        </Readout>

        <TryThis
          goals={[
            { label: 'Find the smallest notebook where the test error drops below 50 cups.', done: maxIndex >= firstBelow50 },
            { label: 'Slide to 120 days. Does the wiggly curve now look like the dashed true pattern?', done: maxIndex >= 4 },
          ]}
        />
      </div>
    </InteractivePanel>
  )
}
