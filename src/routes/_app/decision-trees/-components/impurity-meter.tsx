import { useState } from 'react'

import { PET_COLORS } from '../../-supervised-shared/pet-scatter'

import { Playground, Readout, TryThis, Value } from '@/components/lesson'
import { markerPath, ParamSlider, Plot, PlotFunction } from '@/components/viz'
import { entropy, gini } from '@/lib/ml/trees'

const BAG = 10

/** A bag of 10 pets: how mixed is it? */
export default function ImpurityMeter() {
  const [cats, setCats] = useState(7)
  const dogs = BAG - cats
  const g = gini([cats, dogs])
  const h = entropy([cats, dogs])

  return (
    <Playground
      title="How mixed is the bag?"
      description="A bag holds 10 pets. Change how many are cats and watch both mix scores."
      legend={[
        { label: 'Gini impurity', color: 'var(--viz-model)', shape: 'line' },
        { label: 'Entropy (bits)', color: 'var(--viz-error)', shape: 'dashed' },
      ]}
      onReset={() => setCats(7)}
      readout={
        <Readout>
          <p>
            {cats} cats and {dogs} dogs. <strong>Gini = <Value>{g.toFixed(2)}</Value></strong>: if you pull out two
            pets at random (putting the first back), there is a {Math.round(g * 100)}% chance they are different
            animals. <strong>Entropy = <Value>{h.toFixed(2)} bits</Value></strong>.{' '}
            {g === 0
              ? 'The bag is pure: no questions needed.'
              : g >= 0.5
                ? 'This is as mixed as a bag of two classes can get.'
                : ''}
          </p>
        </Readout>
      }
      controls={
        <ParamSlider
          label="Cats in the bag"
          value={cats}
          min={0}
          max={BAG}
          step={1}
          onChange={setCats}
          format={(v) => `${v} cats, ${BAG - v} dogs`}
          valueText={(v) => `${v} cats and ${BAG - v} dogs`}
        />
      }
      footer={
        <>
          <TryThis done={g === 0}>Make the bag pure (only one kind of animal).</TryThis>
          <TryThis done={g >= 0.5}>Find the most mixed bag. What are both scores there?</TryThis>
        </>
      }
    >
      <div className="flex min-w-0 flex-col gap-4">
        <div aria-hidden="true" className="flex justify-center">
          <svg viewBox={`0 0 ${BAG * 26} 30`} className="h-10 w-auto max-w-full">
            {Array.from({ length: BAG }, (_, i) => (
              <path
                key={i}
                transform={`translate(${13 + i * 26}, 16)`}
                d={markerPath(i < cats ? 'circle' : 'triangle', 9)}
                fill={PET_COLORS[i < cats ? 0 : 1]}
                stroke="var(--background)"
                strokeWidth={1.5}
              />
            ))}
          </svg>
        </div>
        <Plot
          label={`Gini ${g.toFixed(2)}, entropy ${h.toFixed(2)} bits for ${cats} cats and ${dogs} dogs.`}
          xDomain={[0, BAG]}
          yDomain={[0, 1]}
          xLabel="Cats in a bag of 10"
          yLabel="Mix score"
          xTicks={10}
          yTicks={4}
          aspectRatio={2.2}
        >
          {(plot) => (
            <>
              <PlotFunction fn={(c) => gini([c, BAG - c])} color="var(--viz-model)" />
              <PlotFunction fn={(c) => entropy([c, BAG - c])} color="var(--viz-error)" dashed />
              <g aria-hidden="true">
                <line x1={plot.x(cats)} x2={plot.x(cats)} y1={plot.y(0)} y2={plot.y(1)} stroke="var(--muted-foreground)" strokeDasharray="2 3" />
                <circle cx={plot.x(cats)} cy={plot.y(g)} r={5} fill="var(--viz-model)" />
                <circle cx={plot.x(cats)} cy={plot.y(h)} r={5} fill="var(--viz-error)" />
              </g>
            </>
          )}
        </Plot>
      </div>
    </Playground>
  )
}
