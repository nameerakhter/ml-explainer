import { useState } from 'react'

import { Playground, Readout, TryThis, Value } from '@/components/lesson'
import { DataPoint, ParamSlider, Plot, PlotFunction } from '@/components/viz'
import { TEMP_MAX, TEMP_MIN, trueSales } from '@/lib/ml/datasets/ice-cream-sales'
import { DAY_COUNTS, fitWithMoreDays, MAX_DEGREE } from '@/lib/ml/overfitting'

export default function MoreDaysExplorer() {
  const [index, setIndex] = useState(0)
  const [maxIndex, setMaxIndex] = useState(0)
  const dayCount = DAY_COUNTS[index]
  const { train, fit } = fitWithMoreDays(dayCount)
  const first = fitWithMoreDays(DAY_COUNTS[0]).fit
  const firstBelow50 = DAY_COUNTS.findIndex((count) => fitWithMoreDays(count).fit.testMiss < 50)

  function change(value: number) {
    setIndex(value)
    setMaxIndex((m) => Math.max(m, value))
  }

  return (
    <Playground
      title="Same wiggly curve, more days"
      description={`The degree stays at ${MAX_DEGREE}, the bendiest curve from above. Each bigger notebook keeps the first 15 days and adds new ones.`}
      onReset={() => {
        setIndex(0)
        setMaxIndex(0)
      }}
      legend={[
        { label: 'Training days', color: 'var(--viz-data)', shape: 'circle' },
        { label: `Degree-${MAX_DEGREE} curve`, color: 'var(--viz-model)', shape: 'line' },
        { label: 'Hidden true pattern', color: 'var(--viz-axis)', shape: 'dashed' },
      ]}
      readout={
        <Readout>
          <p>
            With <Value>{dayCount}</Value> training days, the degree-{MAX_DEGREE} curve misses future days by{' '}
            <Value>{fit.testMiss.toFixed(0)} cups</Value>
            {index === 0
              ? '. It has 13 knobs and only 15 days to pin them down, so it uses the spare knobs to chase noise.'
              : `, down from ${first.testMiss.toFixed(0)} with 15 days. More days pin the knobs down, and the wiggles calm down.`}
          </p>
        </Readout>
      }
      controls={
        <ParamSlider
          className="sm:col-span-2"
          label="Days in the notebook"
          description={`Pick one of ${DAY_COUNTS.join(', ')}.`}
          min={0}
          max={DAY_COUNTS.length - 1}
          step={1}
          value={index}
          onChange={change}
          format={(v) => `${DAY_COUNTS[v]}`}
          valueText={(v) => `${DAY_COUNTS[v]} days`}
        />
      }
      footer={
        <>
          <TryThis done={maxIndex >= firstBelow50}>Find the smallest notebook where the test error drops below 50 cups.</TryThis>
          <TryThis done={maxIndex >= 4}>Slide to 120 days. Does the wiggly curve now look like the dashed true pattern?</TryThis>
        </>
      }
    >
      <Plot
        label={`Degree ${MAX_DEGREE} curve trained on ${dayCount} days`}
        xDomain={[TEMP_MIN, TEMP_MAX]}
        yDomain={[-40, 420]}
        xLabel="Temperature (°C)"
        yLabel="Cups sold"
      >
        <PlotFunction fn={trueSales} color="var(--viz-axis)" strokeWidth={1.5} dashed samples={150} />
        {train.map((day, i) => (
          <DataPoint key={i} x={day.temp} y={day.sales} radius={dayCount > 60 ? 3 : 4.5} opacity={0.75} />
        ))}
        <PlotFunction fn={(t) => Math.max(-200, Math.min(800, fit.predict(t)))} samples={300} />
      </Plot>
    </Playground>
  )
}
