import { useState } from 'react'

import { PET_LEGEND, PetScatter } from '../../-supervised-shared/pet-scatter'

import { CriterionToggle } from './criterion-toggle'
import { PET_BOUNDS, PET_SAMPLES, questionText } from './pet-samples'

import { Playground, Readout, Stat, TryThis, Value } from '@/components/lesson'
import { Button } from '@/components/ui/button'
import { ParamSlider, Plot, PlotFunction } from '@/components/viz'
import { PET_FEATURES, PETS } from '@/lib/ml/datasets/pets'
import { bestClassSplit, type Criterion, scoreSplit } from '@/lib/ml/trees'
import { cn } from '@/lib/utils'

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

  // The highest gain on this feature sets the top of the gain chart.
  const maxGain = Math.max(0.05, bestForFeature?.gain ?? 0) * 1.1

  const describe = (counts: number[]) => {
    const [c, d] = counts
    if (c + d === 0) return 'empty'
    if (c === 0 || d === 0) return `${c + d} ${c ? 'cats' : 'dogs'} (pure)`
    return `${c} cats and ${d} dogs`
  }

  return (
    <Playground
      title="Ask one question"
      description="Choose a feature and a cut-off. Pets with a value at or below the cut-off go left, the rest go right."
      legend={[
        ...PET_LEGEND,
        { label: 'Cut-off', color: 'var(--viz-model)', shape: 'line' },
        { label: '“Yes” side (≤ cut-off)', color: 'var(--viz-highlight)', shape: 'area' },
      ]}
      onReset={() => {
        setFeature(0)
        setThreshold(5)
        setCriterion('gini')
        setUsedButton(false)
      }}
      readout={
        <Readout>
          <p>
            Asking “is {questionText(feature, threshold)}?” sends {describe(score.leftCounts)} to the yes side and{' '}
            {describe(score.rightCounts)} to the no side. The {criterionName} drops from{' '}
            <Value>{score.parentImpurity.toFixed(3)}</Value> to <Value>{score.weightedImpurity.toFixed(3)}</Value>, a gain
            of <Value>{score.gain.toFixed(3)}</Value>.
            {bestForFeature && Math.abs(score.gain - bestForFeature.gain) < 1e-9
              ? ` That is the best possible question about ${f.name}.`
              : ''}
          </p>
        </Readout>
      }
      controls={
        <>
          <ParamSlider
            label={`Cut-off for ${f.name} (${f.unit})`}
            description="Pets at or below this value go to the yes side."
            value={threshold}
            min={range.min}
            max={range.max}
            step={feature === 0 ? 0.1 : 0.25}
            onChange={(value) => {
              setThreshold(value)
              setUsedButton(false)
            }}
            format={(v) => `${v.toFixed(1)} ${f.unit}`}
            valueText={(v) => `${f.name} cut-off ${v.toFixed(1)} ${f.unit}`}
          />
          <div className="flex flex-wrap items-center gap-2 self-end">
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
        </>
      }
      footer={
        <>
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
        </>
      }
    >
      <div className="flex min-w-0 flex-col gap-5">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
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
        </div>

        <PetScatter
          label={`Split on ${questionText(feature, threshold)}. Yes side: ${describe(score.leftCounts)}. No side: ${describe(score.rightCounts)}.`}
          pets={PETS}
          background={(plot) => {
            const left = plot.margin.left
            const top = plot.margin.top
            return feature === 0 ? (
              <rect x={left} y={top} width={plot.x(threshold) - left} height={plot.innerHeight} fill="var(--viz-highlight)" fillOpacity={0.12} aria-hidden="true" />
            ) : (
              <rect x={left} y={plot.y(threshold)} width={plot.innerWidth} height={top + plot.innerHeight - plot.y(threshold)} fill="var(--viz-highlight)" fillOpacity={0.12} aria-hidden="true" />
            )
          }}
        >
          {(plot) => (
            <g aria-hidden="true" pointerEvents="none">
              {feature === 0 ? (
                <line x1={plot.x(threshold)} x2={plot.x(threshold)} y1={plot.margin.top} y2={plot.margin.top + plot.innerHeight} stroke="var(--viz-model)" strokeWidth={3} />
              ) : (
                <line x1={plot.margin.left} x2={plot.margin.left + plot.innerWidth} y1={plot.y(threshold)} y2={plot.y(threshold)} stroke="var(--viz-model)" strokeWidth={3} />
              )}
              <text
                x={feature === 0 ? plot.x(threshold) + 6 : plot.margin.left + 6}
                y={feature === 0 ? plot.margin.top + 14 : plot.y(threshold) - 6}
                className="fill-foreground text-[12px] font-semibold"
              >
                {questionText(feature, threshold)}?
              </text>
            </g>
          )}
        </PetScatter>

        <div className="grid gap-3 sm:grid-cols-3">
          <SideCard title={`Yes: ${questionText(feature, threshold)}`} counts={score.leftCounts} value={score.leftImpurity} criterionName={criterionName} />
          <SideCard title={`No: ${questionText(feature, threshold, '>')}`} counts={score.rightCounts} value={score.rightImpurity} criterionName={criterionName} />
          <Stat
            label={`Mix before → after (weighted) · ${criterion === 'gini' ? 'Gini gain' : 'Information gain'}`}
            value={`${score.parentImpurity.toFixed(3)} → ${score.weightedImpurity.toFixed(3)}`}
            hint={`Gain ${score.gain.toFixed(3)}`}
          />
        </div>

        <div className="flex min-w-0 flex-col gap-1">
          <p className="text-xs text-muted-foreground">
            Gain for every possible cut-off on {f.name}. The computer tries them all and keeps the highest.
          </p>
          <Plot
            label={`Gain curve along ${f.name}. Highest gain ${bestForFeature?.gain.toFixed(3) ?? 0} at ${bestForFeature?.threshold.toFixed(1) ?? '-'} ${f.unit}.`}
            xDomain={[range.min, range.max]}
            yDomain={[0, maxGain]}
            xLabel={`Cut-off: ${f.name} (${f.unit})`}
            yLabel="Gain"
            yTicks={3}
            aspectRatio={3}
            minHeight={160}
          >
            {(plot) => (
              <>
                <PlotFunction
                  fn={(t) => scoreSplit(PET_SAMPLES, feature, t, criterion, 2).gain}
                  color="var(--viz-model)"
                  samples={160}
                />
                <g aria-hidden="true">
                  <line x1={plot.x(threshold)} x2={plot.x(threshold)} y1={plot.margin.top} y2={plot.margin.top + plot.innerHeight} stroke="var(--viz-highlight)" strokeWidth={2} />
                  <circle cx={plot.x(threshold)} cy={plot.y(score.gain)} r={4.5} fill="var(--viz-highlight)" />
                </g>
              </>
            )}
          </Plot>
        </div>
      </div>
    </Playground>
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
        <div style={{ width: `${total ? (counts[0] / total) * 100 : 0}%`, background: 'var(--viz-class-a)' }} />
        <div style={{ width: `${total ? (counts[1] / total) * 100 : 0}%`, background: 'var(--viz-class-b)' }} />
      </div>
      <p className={cn('mt-1 font-mono text-xs tabular-nums', value === 0 && 'text-viz-model font-semibold')}>
        {criterionName} {value.toFixed(3)}
        {value === 0 && total > 0 ? ' (pure)' : ''}
      </p>
    </div>
  )
}

