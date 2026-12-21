import * as d3 from 'd3'
import { useState } from 'react'

import { Legend, Num, Readout, TryThis, useChartWidth } from '../../train-test-split/-track-kit'

import { InteractivePanel } from '@/components/ml-explainer'
import { Slider } from '@/components/ui/slider'
import {
  BEST_WEIGHTS,
  bowlContour,
  bowlLoss,
  budgetShape,
  constrainedBest,
  penaltySize,
  type Penalty,
  type Vec2,
} from '@/lib/ml/regularization'

const DOMAIN: [number, number] = [-1.2, 3.2]
const LEVELS = [0.25, 0.75, 1.5, 2.5, 4]

function ShapePanel({ penalty, budget, size }: { penalty: Penalty; budget: number; size: number }) {
  const pad = 26
  const s = d3.scaleLinear().domain(DOMAIN).range([pad, size - 8])
  const sy = d3.scaleLinear().domain(DOMAIN).range([size - pad, 8])
  const toPath = (points: Vec2[], close = false) =>
    (d3.line<Vec2>().x((p) => s(p.w1)).y((p) => sy(p.w2))(points) ?? '') + (close ? 'Z' : '')
  const best = constrainedBest(penalty, budget)
  const touching = bowlLoss(best)
  return (
    <svg width={size} height={size} role="img" aria-label={`${penalty === 'l1' ? 'Diamond' : 'Circle'} budget of size ${budget.toFixed(1)} and the loss contours`}>
      <line x1={s(DOMAIN[0])} x2={s(DOMAIN[1])} y1={sy(0)} y2={sy(0)} stroke="var(--ml-axis)" />
      <line x1={s(0)} x2={s(0)} y1={sy(DOMAIN[0])} y2={sy(DOMAIN[1])} stroke="var(--ml-axis)" />
      <text x={size - 10} y={sy(0) - 6} textAnchor="end" className="fill-muted-foreground text-[11px]">w₁</text>
      <text x={s(0) + 6} y={16} className="fill-muted-foreground text-[11px]">w₂</text>
      <path d={toPath(budgetShape(penalty, budget), true)} fill="var(--ml-margin)" fillOpacity={0.3} stroke="var(--ml-support-vector)" strokeWidth={2} />
      {LEVELS.map((level) => (
        <path key={level} d={toPath(bowlContour(level))} fill="none" stroke="var(--ml-loss)" strokeWidth={1} opacity={0.55} />
      ))}
      {touching > 1e-6 ? (
        <path d={toPath(bowlContour(touching))} fill="none" stroke="var(--ml-loss)" strokeWidth={2.2} />
      ) : null}
      <path
        d={`M${s(BEST_WEIGHTS.w1) - 5} ${sy(BEST_WEIGHTS.w2) - 5} L${s(BEST_WEIGHTS.w1) + 5} ${sy(BEST_WEIGHTS.w2) + 5} M${s(BEST_WEIGHTS.w1) + 5} ${sy(BEST_WEIGHTS.w2) - 5} L${s(BEST_WEIGHTS.w1) - 5} ${sy(BEST_WEIGHTS.w2) + 5}`}
        stroke="var(--ml-loss)"
        strokeWidth={2.5}
      />
      <circle cx={s(best.w1)} cy={sy(best.w2)} r={6} fill="var(--ml-regression-line)" stroke="var(--card)" strokeWidth={2} />
    </svg>
  )
}

export default function ConstraintShapesExplorer() {
  const [ref, width] = useChartWidth()
  const [budget, setBudget] = useState(3.2)
  const [cornerZeroSeen, setCornerZeroSeen] = useState(false)
  const size = Math.min(300, width >= 560 ? Math.floor((width - 24) / 2) : width)
  const l1 = constrainedBest('l1', budget)
  const l2 = constrainedBest('l2', budget)
  const l1Zero = Math.abs(l1.w2) < 1e-9
  const l2Zero = Math.abs(l2.w2) < 1e-9
  const inside = penaltySize('l1', BEST_WEIGHTS) <= budget

  function change(value: number) {
    setBudget(value)
    const a = constrainedBest('l1', value)
    const b = constrainedBest('l2', value)
    if (Math.abs(a.w2) < 1e-9 && Math.abs(b.w2) > 0.1) setCornerZeroSeen(true)
  }

  return (
    <InteractivePanel
      title="Diamond vs. circle"
      description="A model with only two weights. The weights must stay inside the yellow shape. Where do they end up?"
    >
      <div className="grid gap-4">
        <Legend
          items={[
            { label: 'Allowed weights (budget)', color: 'var(--ml-margin)', shape: 'band' },
            { label: 'Equal-loss rings around the best weights (×)', color: 'var(--ml-loss)', shape: 'line' },
            { label: 'Chosen weights', color: 'var(--ml-regression-line)', shape: 'circle' },
          ]}
        />
        <div ref={ref} className="min-w-0 overflow-hidden">
          <div className="flex flex-wrap justify-center gap-6">
            <figure className="space-y-1 text-center">
              <ShapePanel penalty="l1" budget={budget} size={size} />
              <figcaption className="text-sm font-semibold">L1: |w₁| + |w₂| ≤ budget</figcaption>
            </figure>
            <figure className="space-y-1 text-center">
              <ShapePanel penalty="l2" budget={budget} size={size} />
              <figcaption className="text-sm font-semibold">L2: w₁² + w₂² ≤ budget²</figcaption>
            </figure>
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="budget" className="block text-sm font-medium">
            Budget (smaller = stronger penalty): <Num>{budget.toFixed(1)}</Num>
          </label>
          <Slider id="budget" min={0.2} max={3.2} step={0.1} value={[budget]} onValueChange={([value]) => change(value)} />
        </div>

        <Readout>
          {inside ? (
            <>
              The budget is big enough to hold the best weights (×), so both penalties pick them: w₁ ={' '}
              <Num>{BEST_WEIGHTS.w1.toFixed(2)}</Num>, w₂ = <Num>{BEST_WEIGHTS.w2.toFixed(2)}</Num>. A loose budget changes nothing.
            </>
          ) : (
            <>
              L1 picks w₁ = <Num>{l1.w1.toFixed(2)}</Num>, w₂ = <Num>{l1.w2.toFixed(2)}</Num>
              {l1Zero ? ' — the ring first touches the diamond at a corner, so w₂ is exactly zero.' : '.'} L2 picks w₁ ={' '}
              <Num>{l2.w1.toFixed(2)}</Num>, w₂ = <Num>{l2.w2.toFixed(2)}</Num>
              {l2Zero ? '.' : ' — the circle has no corners, so both weights shrink but stay above zero.'}
            </>
          )}
        </Readout>

        <TryThis
          goals={[
            { label: 'Shrink the budget until L1 sets w₂ to exactly 0 while L2 keeps it.', done: cornerZeroSeen },
            { label: 'Grow the budget back until both shapes contain the ×.', done: cornerZeroSeen && inside },
          ]}
        />
      </div>
    </InteractivePanel>
  )
}
