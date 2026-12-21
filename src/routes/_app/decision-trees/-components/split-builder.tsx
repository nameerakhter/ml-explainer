import * as d3 from 'd3'
import { useState } from 'react'

import {
  Legend,
  ParamSlider,
  PetPlot,
  petX,
  petY,
  PlotAxes,
  Readout,
  SWATCH,
  TryThis,
  TryThisList,
} from '../../-track-supervised'

import { CriterionToggle } from './criterion-toggle'
import { PET_BOUNDS, PET_SAMPLES, questionText } from './pet-samples'


import { InteractivePanel } from '@/components/ml-explainer'
import { Button } from '@/components/ui/button'
import { PET_FEATURES, PETS } from '@/lib/ml/datasets/pets'
import { bestClassSplit, type Criterion, scoreSplit } from '@/lib/ml/trees'
import { cn } from '@/lib/utils'

const GAIN_W = 420
const GAIN_H = 150
const GAIN_M = { top: 10, right: 14, bottom: 40, left: 50 }

/** Pick one question (feature + threshold) and score how well it separates cats from dogs. */
export default function SplitBuilder() {
  const [criterion, setCriterion] = useState<Criterion>('gini')
  const [feature, setFeature] = useState(0)
  const [threshold, setThreshold] = useState(5)
  // True while the cut-off came from the "Best cut-off" button, so the "by hand" goal does not tick.
  const [usedButton, setUsedButton] = useState(false)

  const score = scoreSplit(PET_SAMPLES, feature, threshold, criterion, 2)
  const bestForFeature = bestClassSplit(PET_SAMPLES, [feature], criterion, 2)
  const bestOverall = bestClassSplit(PET_SAMPLES, [0, 1], criterion, 2)
  const range = { min: PET_BOUNDS.min[feature], max: PET_BOUNDS.max[feature] }
  const f = PET_FEATURES[feature]
  const criterionName = criterion === 'gini' ? 'Gini' : 'entropy'

  // Gain for every threshold along this feature, to show the search the computer does.
  const gainX = d3.scaleLinear().domain([range.min, range.max]).range([GAIN_M.left, GAIN_W - GAIN_M.right])
  const thresholds = d3.range(range.min, range.max + 0.001, (range.max - range.min) / 160)
  const gains = thresholds.map((t) => scoreSplit(PET_SAMPLES, feature, t, criterion, 2).gain)
  const gainY = d3
    .scaleLinear()
    .domain([0, Math.max(0.05, ...gains) * 1.1])
    .range([GAIN_H - GAIN_M.bottom, GAIN_M.top])
  const gainPath =
    d3
      .line<number>()
      .x((_, i) => gainX(thresholds[i]))
      .y((g) => gainY(g))
      .curve(d3.curveStepAfter)(gains) ?? ''

  const describe = (counts: number[]) => {
    const [c, d] = counts
    if (c + d === 0) return 'empty'
    if (c === 0 || d === 0) return `${c + d} ${c ? 'cats' : 'dogs'} (pure)`
    return `${c} cats and ${d} dogs`
  }

  const [plotLeft, plotRight] = petX.range()
  const [plotBottom, plotTop] = petY.range()

  return (
    <InteractivePanel
      title="Ask one question"
      description="Choose a feature and a cut-off. Pets with a value at or below the cut-off go left, the rest go right."
    >
      <div className="grid gap-5">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-muted-foreground">Question about:</span>
          {PET_FEATURES.map((option, index) => (
            <Button
              key={option.key}
              size="sm"
              variant={feature === index ? 'default' : 'outline'}
              aria-pressed={feature === index}
              onClick={() => {
                setFeature(index)
                setUsedButton(false)
                setThreshold((PET_BOUNDS.min[index] + PET_BOUNDS.max[index]) / 2)
              }}
            >
              {option.name}
            </Button>
          ))}
        </div>
        <CriterionToggle value={criterion} onChange={setCriterion} />
        <Legend
          items={[
            { label: 'Cat', swatch: SWATCH.class0 },
            { label: 'Dog', swatch: SWATCH.class1 },
            { label: 'Cut-off', swatch: SWATCH.line('var(--ml-decision-boundary)') },
            { label: '“Yes” side (≤ cut-off)', swatch: SWATCH.area('var(--ml-accent)') },
          ]}
        />
        <PetPlot
          label={`Split on ${questionText(feature, threshold)}. Yes side: ${describe(score.leftCounts)}. No side: ${describe(score.rightCounts)}.`}
          pets={PETS}
          background={
            feature === 0 ? (
              <rect x={plotLeft} y={plotTop} width={petX(threshold) - plotLeft} height={plotBottom - plotTop} fill="var(--ml-accent)" fillOpacity={0.08} />
            ) : (
              <rect x={plotLeft} y={petY(threshold)} width={plotRight - plotLeft} height={plotBottom - petY(threshold)} fill="var(--ml-accent)" fillOpacity={0.08} />
            )
          }
        >
          {feature === 0 ? (
            <line x1={petX(threshold)} x2={petX(threshold)} y1={plotTop} y2={plotBottom} stroke="var(--ml-decision-boundary)" strokeWidth={3} />
          ) : (
            <line x1={plotLeft} x2={plotRight} y1={petY(threshold)} y2={petY(threshold)} stroke="var(--ml-decision-boundary)" strokeWidth={3} />
          )}
          <text
            x={feature === 0 ? petX(threshold) + 6 : plotLeft + 6}
            y={feature === 0 ? plotTop + 14 : petY(threshold) - 6}
            className="fill-foreground text-[12px] font-semibold"
          >
            {questionText(feature, threshold)}?
          </text>
        </PetPlot>

        <ParamSlider
          label={`Cut-off for ${f.name} (${f.unit})`}
          value={threshold}
          min={range.min}
          max={range.max}
          step={feature === 0 ? 0.1 : 0.25}
          onChange={(value) => {
            setThreshold(value)
            setUsedButton(false)
          }}
          display={`${threshold.toFixed(1)} ${f.unit}`}
        />

        <div className="grid gap-3 sm:grid-cols-3">
          <SideCard title={`Yes: ${questionText(feature, threshold)}`} counts={score.leftCounts} value={score.leftImpurity} criterionName={criterionName} />
          <SideCard title={`No: ${questionText(feature, threshold, '>')}`} counts={score.rightCounts} value={score.rightImpurity} criterionName={criterionName} />
          <div className="bg-muted/50 rounded-lg px-4 py-3 text-sm">
            <p className="text-muted-foreground text-xs">Mix before → after (weighted)</p>
            <p className="font-mono tabular-nums">
              {score.parentImpurity.toFixed(3)} → {score.weightedImpurity.toFixed(3)}
            </p>
            <p className="text-muted-foreground mt-1 text-xs">{criterion === 'gini' ? 'Gini gain' : 'Information gain'}</p>
            <p className="font-mono text-lg font-semibold tabular-nums">{score.gain.toFixed(3)}</p>
          </div>
        </div>

        <figure className="grid gap-1">
          <figcaption className="text-muted-foreground text-xs">
            Gain for every possible cut-off on {f.name}. The computer tries them all and keeps the highest.
          </figcaption>
          <svg viewBox={`0 0 ${GAIN_W} ${GAIN_H}`} className="h-auto w-full" role="img" aria-label={`Gain curve along ${f.name}. Highest gain ${bestForFeature?.gain.toFixed(3) ?? 0} at ${bestForFeature?.threshold.toFixed(1) ?? '-'} ${f.unit}.`}>
            <PlotAxes x={gainX} y={gainY} xLabel={`Cut-off: ${f.name} (${f.unit})`} yLabel="Gain" yTicks={3} />
            <path d={gainPath} fill="none" stroke="var(--ml-accent)" strokeWidth={2} />
            <line x1={gainX(threshold)} x2={gainX(threshold)} y1={gainY.range()[0]} y2={gainY.range()[1]} stroke="var(--ml-decision-boundary)" strokeWidth={2} />
            <circle cx={gainX(threshold)} cy={gainY(score.gain)} r={4.5} fill="var(--ml-decision-boundary)" />
          </svg>
        </figure>

        <Readout>
          Asking “is {questionText(feature, threshold)}?” sends {describe(score.leftCounts)} to the yes side and{' '}
          {describe(score.rightCounts)} to the no side. The {criterionName} drops from {score.parentImpurity.toFixed(3)} to{' '}
          {score.weightedImpurity.toFixed(3)}, a gain of <strong className="font-mono">{score.gain.toFixed(3)}</strong>.
          {bestForFeature && Math.abs(score.gain - bestForFeature.gain) < 1e-9 ? ` That is the best possible question about ${f.name}.` : ''}
        </Readout>

        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="outline"
            disabled={!bestForFeature}
            onClick={() => {
              if (!bestForFeature) return
              setThreshold(bestForFeature.threshold)
              setUsedButton(true)
            }}
          >
            Best cut-off for {f.name}
          </Button>
        </div>

        <TryThisList>
          <TryThis done={score.gain > 0.1}>Find any question with a gain above 0.100.</TryThis>
          <TryThis done={!usedButton && feature === 0 && bestForFeature !== null && Math.abs(score.gain - bestForFeature.gain) < 1e-9}>
            Find the best cut-off for weight by hand (watch the gain curve).
          </TryThis>
          <TryThis done={bestOverall !== null && Math.abs(score.gain - bestOverall.gain) < 1e-9}>
            Find the best question of all, on either feature.
          </TryThis>
          <TryThis done={criterion === 'entropy' && bestOverall !== null && Math.abs(score.gain - bestOverall.gain) < 1e-9}>
            Switch to entropy and find the best question again. Is it the same one?
          </TryThis>
        </TryThisList>
      </div>
    </InteractivePanel>
  )
}

function SideCard({
  title,
  counts,
  value,
  criterionName,
}: {
  title: string
  counts: number[]
  value: number
  criterionName: string
}) {
  const total = counts[0] + counts[1]
  return (
    <div className="bg-muted/50 rounded-lg px-4 py-3 text-sm">
      <p className="text-muted-foreground text-xs">{title}</p>
      <p className="font-mono tabular-nums">
        ● {counts[0]} cats · ▲ {counts[1]} dogs
      </p>
      <div className="mt-1.5 flex h-2 overflow-hidden rounded-full" aria-hidden>
        <div style={{ width: `${total ? (counts[0] / total) * 100 : 0}%`, background: 'var(--ml-class-0)' }} />
        <div style={{ width: `${total ? (counts[1] / total) * 100 : 0}%`, background: 'var(--ml-class-1)' }} />
      </div>
      <p className={cn('mt-1 font-mono text-xs tabular-nums', value === 0 && 'text-ml-regression-line font-semibold')}>
        {criterionName} {value.toFixed(3)}
        {value === 0 && total > 0 ? ' (pure)' : ''}
      </p>
    </div>
  )
}

