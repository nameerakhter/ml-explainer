import * as d3 from 'd3'
import { useMemo, useState } from 'react'

import { Axes, Legend, Num, Readout, TryThis, useChartWidth } from '../-track-kit'

import { InteractivePanel } from '@/components/ml-explainer'
import { Slider } from '@/components/ui/slider'
import { PEEK_MAX_MODELS, simulatePeeking } from '@/lib/ml/train-test-split'

const HEIGHT = 260
const MARGIN = { top: 24, right: 16, bottom: 44, left: 44 }

export default function PeekingExplorer() {
  const [ref, width] = useChartWidth()
  const [models, setModels] = useState(5)
  const [visited, setVisited] = useState({ one: false, many: false })
  const results = useMemo(() => simulatePeeking(), [])
  const current = results[models - 1]
  const gap = current.fresh - current.peeked

  const x = d3.scaleLinear().domain([1, PEEK_MAX_MODELS]).range([MARGIN.left, width - MARGIN.right])
  const y = d3.scaleLinear().domain([20, 45]).range([HEIGHT - MARGIN.bottom, MARGIN.top])
  const line = (key: 'peeked' | 'fresh') =>
    d3
      .line<(typeof results)[number]>()
      .x((d) => x(d.models))
      .y((d) => y(d[key]))(results) ?? ''

  function change(value: number) {
    setModels(value)
    setVisited((v) => ({ one: v.one || value === 1, many: v.many || value >= 30 }))
  }

  return (
    <InteractivePanel
      title="What happens when you peek?"
      description="You try many models and keep the one with the best grade on a 10-day set. Then a brand-new 10-day set grades the winner fairly. Averaged over 400 repeats."
    >
      <div className="grid gap-4">
        <Legend
          items={[
            { label: 'Winner’s grade on the set you chose it with', color: 'var(--ml-class-1)', shape: 'line' },
            { label: 'Same winner on brand-new days', color: 'var(--ml-class-0)', shape: 'line' },
          ]}
        />
        <div ref={ref} className="min-w-0 overflow-hidden">
          <svg width={width} height={HEIGHT} role="img" aria-label="Average grades of the chosen model on the peeked set and on new days, by number of models tried">
            <Axes
              x={x}
              y={y}
              xLabel="Number of models you tried"
              yLabel="Typical miss (cups)"
              xTicks={[1, 10, 20, 30, 40, 50]}
              yTicks={[20, 25, 30, 35, 40, 45]}
            />
            <path d={line('fresh')} fill="none" stroke="var(--ml-class-0)" strokeWidth={2.5} />
            <path d={line('peeked')} fill="none" stroke="var(--ml-class-1)" strokeWidth={2.5} strokeDasharray="6 3" />
            <line x1={x(models)} x2={x(models)} y1={y(45)} y2={y(20)} stroke="var(--ml-axis)" strokeDasharray="2 3" />
            <line x1={x(models)} x2={x(models)} y1={y(current.fresh)} y2={y(current.peeked)} stroke="var(--ml-residual)" strokeWidth={4} opacity={0.5} />
            <circle cx={x(models)} cy={y(current.fresh)} r={5} fill="var(--ml-class-0)" />
            <circle cx={x(models)} cy={y(current.peeked)} r={5} fill="var(--ml-class-1)" />
          </svg>
        </div>

        <div className="space-y-2">
          <label htmlFor="models-tried" className="block text-sm font-medium">
            Models you try before picking one: <Num>{models}</Num>
          </label>
          <Slider
            id="models-tried"
            min={1}
            max={PEEK_MAX_MODELS}
            step={1}
            value={[models]}
            onValueChange={([value]) => change(value)}
            aria-valuetext={`${models} models`}
          />
        </div>

        <Readout>
          {models === 1 ? (
            <>
              With one model there is no choice to make. Its grade on the 10 days (
              <Num>{current.peeked.toFixed(1)} cups</Num>) matches its grade on brand-new days (
              <Num>{current.fresh.toFixed(1)} cups</Num>) on average. The grade is honest.
            </>
          ) : (
            <>
              You kept the best of <Num>{models}</Num> models. On the days you peeked at, it misses by{' '}
              <Num>{current.peeked.toFixed(1)} cups</Num>. On brand-new days it misses by{' '}
              <Num>{current.fresh.toFixed(1)} cups</Num>. Peeking made it look{' '}
              <Num>{gap.toFixed(1)} cups</Num> better than it really is.
            </>
          )}
        </Readout>

        <TryThis
          goals={[
            { label: 'Slide to 1 model. Are the two grades about equal?', done: visited.one },
            { label: 'Slide to 30 models or more. How big does the gap get?', done: visited.many },
          ]}
        />
      </div>
    </InteractivePanel>
  )
}
