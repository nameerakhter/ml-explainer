import * as d3 from 'd3'
import { useMemo, useState } from 'react'

import { Playground, Readout, TryThis, Value } from '@/components/lesson'
import { ParamSlider, Plot } from '@/components/viz'
import { PEEK_MAX_MODELS, simulatePeeking } from '@/lib/ml/train-test-split'

const DEFAULT_MODELS = 5

export default function PeekingExplorer() {
  const [models, setModels] = useState(DEFAULT_MODELS)
  const [visited, setVisited] = useState({ one: false, many: false })
  const results = useMemo(() => simulatePeeking(), [])
  const current = results[models - 1]
  const gap = current.fresh - current.peeked

  function change(value: number) {
    setModels(value)
    setVisited((v) => ({ one: v.one || value === 1, many: v.many || value >= 30 }))
  }

  return (
    <Playground
      title="What happens when you peek?"
      description="You try many models and keep the one with the best grade on a 10-day set. Then a brand-new 10-day set grades the winner fairly. Averaged over 400 repeats."
      onReset={() => {
        setModels(DEFAULT_MODELS)
        setVisited({ one: false, many: false })
      }}
      legend={[
        { label: 'Winner’s grade on the set you chose it with', color: 'var(--viz-highlight)', shape: 'dashed' },
        { label: 'Same winner on brand-new days', color: 'var(--viz-model)', shape: 'line' },
      ]}
      readout={
        <Readout>
          <p>
            {models === 1 ? (
              <>
                With one model there is no choice to make. Its grade on the 10 days (
                <Value>{current.peeked.toFixed(1)} cups</Value>) matches its grade on brand-new days (
                <Value>{current.fresh.toFixed(1)} cups</Value>) on average. The grade is honest.
              </>
            ) : (
              <>
                You kept the best of <Value>{models}</Value> models. On the days you peeked at, it misses by{' '}
                <Value>{current.peeked.toFixed(1)} cups</Value>. On brand-new days it misses by{' '}
                <Value>{current.fresh.toFixed(1)} cups</Value>. Peeking made it look{' '}
                <Value>{gap.toFixed(1)} cups</Value> better than it really is.
              </>
            )}
          </p>
        </Readout>
      }
      controls={
        <ParamSlider
          className="sm:col-span-2"
          label="Models you try before picking one"
          description="More models to choose from means more chances to get lucky on the 10 days."
          min={1}
          max={PEEK_MAX_MODELS}
          step={1}
          value={models}
          onChange={change}
          valueText={(v) => `${v} ${v === 1 ? 'model' : 'models'}`}
        />
      }
      footer={
        <>
          <TryThis done={visited.one}>Slide to 1 model. Are the two grades about equal?</TryThis>
          <TryThis done={visited.many}>Slide to 30 models or more. How big does the gap get?</TryThis>
        </>
      }
    >
      <Plot
        label="Average grades of the chosen model on the peeked set and on new days, by number of models tried"
        xDomain={[1, PEEK_MAX_MODELS]}
        yDomain={[20, 45]}
        xLabel="Number of models you tried"
        yLabel="Typical miss (cups)"
        xTicks={5}
      >
        {({ x, y }) => {
          const line = (key: 'peeked' | 'fresh') =>
            d3
              .line<(typeof results)[number]>()
              .x((d) => x(d.models))
              .y((d) => y(d[key]))(results) ?? ''
          return (
            <>
              <path d={line('fresh')} fill="none" stroke="var(--viz-model)" strokeWidth={2.5} />
              <path d={line('peeked')} fill="none" stroke="var(--viz-highlight)" strokeWidth={2.5} strokeDasharray="6 5" />
              <line x1={x(models)} x2={x(models)} y1={y(45)} y2={y(20)} stroke="var(--viz-axis)" strokeDasharray="2 3" />
              <line
                x1={x(models)}
                x2={x(models)}
                y1={y(current.fresh)}
                y2={y(current.peeked)}
                stroke="var(--viz-error)"
                strokeWidth={4}
                opacity={0.5}
              />
              <circle cx={x(models)} cy={y(current.fresh)} r={5} fill="var(--viz-model)" />
              <circle cx={x(models)} cy={y(current.peeked)} r={5} fill="var(--viz-highlight)" />
            </>
          )
        }}
      </Plot>
    </Playground>
  )
}
