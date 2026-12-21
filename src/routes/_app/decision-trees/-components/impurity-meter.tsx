import * as d3 from 'd3'
import { useState } from 'react'

import {
  ClassMarker,
  Legend,
  ParamSlider,
  PlotAxes,
  Readout,
  SWATCH,
  TryThis,
  TryThisList,
} from '../../-track-supervised'

import { InteractivePanel } from '@/components/ml-explainer'
import { entropy, gini } from '@/lib/ml/trees'

const BAG = 10
const W = 420
const H = 200
const M = { top: 12, right: 14, bottom: 44, left: 50 }
const x = d3.scaleLinear().domain([0, BAG]).range([M.left, W - M.right])
const y = d3.scaleLinear().domain([0, 1]).range([H - M.bottom, M.top])
const CURVE_XS = d3.range(0, BAG + 0.001, 0.1)
const giniPath = d3.line<number>().x((c) => x(c)).y((c) => y(gini([c, BAG - c])))(CURVE_XS) ?? ''
const entropyPath = d3.line<number>().x((c) => x(c)).y((c) => y(entropy([c, BAG - c])))(CURVE_XS) ?? ''

/** A bag of 10 pets: how mixed is it? */
export default function ImpurityMeter() {
  const [cats, setCats] = useState(7)
  const dogs = BAG - cats
  const g = gini([cats, dogs])
  const h = entropy([cats, dogs])

  return (
    <InteractivePanel
      title="How mixed is the bag?"
      description="A bag holds 10 pets. Change how many are cats and watch both mix scores."
    >
      <div className="grid gap-5">
        <div className="flex flex-wrap justify-center gap-1" aria-hidden>
          <svg viewBox={`0 0 ${BAG * 26} 30`} className="h-10 w-auto max-w-full">
            {Array.from({ length: BAG }, (_, i) => (
              <ClassMarker key={i} cx={13 + i * 26} cy={16} r={9} label={i < cats ? 0 : 1} />
            ))}
          </svg>
        </div>
        <ParamSlider
          label="Cats in the bag"
          value={cats}
          min={0}
          max={BAG}
          step={1}
          onChange={setCats}
          display={`${cats} cats, ${dogs} dogs`}
        />
        <Legend
          items={[
            { label: 'Gini impurity', swatch: SWATCH.line('var(--ml-accent)') },
            { label: 'Entropy (bits)', swatch: SWATCH.line('var(--ml-loss)', true) },
          ]}
        />
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`Gini ${g.toFixed(2)}, entropy ${h.toFixed(2)} bits for ${cats} cats and ${dogs} dogs.`}>
          <PlotAxes x={x} y={y} xLabel="Cats in a bag of 10" yLabel="Mix score" xTicks={10} yTicks={4} />
          <path d={giniPath} fill="none" stroke="var(--ml-accent)" strokeWidth={2.5} />
          <path d={entropyPath} fill="none" stroke="var(--ml-loss)" strokeWidth={2.5} strokeDasharray="6 4" />
          <line x1={x(cats)} x2={x(cats)} y1={y(0)} y2={y(1)} stroke="var(--muted-foreground)" strokeDasharray="2 3" />
          <circle cx={x(cats)} cy={y(g)} r={5} fill="var(--ml-accent)" />
          <circle cx={x(cats)} cy={y(h)} r={5} fill="var(--ml-loss)" />
        </svg>
        <Readout>
          {cats} cats and {dogs} dogs. <strong>Gini = {g.toFixed(2)}</strong>: if you pull out two pets at random
          (putting the first back), there is a {Math.round(g * 100)}% chance they are different animals.{' '}
          <strong>Entropy = {h.toFixed(2)} bits</strong>.{' '}
          {g === 0 ? 'The bag is pure: no questions needed.' : g >= 0.5 ? 'This is as mixed as a bag of two classes can get.' : ''}
        </Readout>
        <TryThisList>
          <TryThis done={g === 0}>Make the bag pure (only one kind of animal).</TryThis>
          <TryThis done={g >= 0.5}>Find the most mixed bag. What are both scores there?</TryThis>
        </TryThisList>
      </div>
    </InteractivePanel>
  )
}
