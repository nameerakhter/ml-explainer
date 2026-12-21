import * as d3 from 'd3'
import { useState } from 'react'

import { Playground, Readout, TryThis, Value } from '@/components/lesson'
import { ParamSlider, Plot } from '@/components/viz'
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
const DEFAULT_BUDGET = 3.2

function ShapePanel({ penalty, budget }: { penalty: Penalty; budget: number }) {
  const best = constrainedBest(penalty, budget)
  const touching = bowlLoss(best)
  return (
    <Plot
      label={`${penalty === 'l1' ? 'Diamond' : 'Circle'} budget of size ${budget.toFixed(1)} and the loss contours`}
      xDomain={DOMAIN}
      yDomain={DOMAIN}
      axes={false}
      grid={false}
      aspectRatio={1}
      minHeight={220}
      maxHeight={300}
      margin={{ top: 8, right: 8, bottom: 8, left: 8 }}
    >
      {({ x, y, clipPath }) => {
        const toPath = (points: Vec2[], close = false) =>
          (d3.line<Vec2>().x((p) => x(p.w1)).y((p) => y(p.w2))(points) ?? '') + (close ? 'Z' : '')
        return (
          <>
            <line x1={x(DOMAIN[0])} x2={x(DOMAIN[1])} y1={y(0)} y2={y(0)} stroke="var(--viz-axis)" />
            <line x1={x(0)} x2={x(0)} y1={y(DOMAIN[0])} y2={y(DOMAIN[1])} stroke="var(--viz-axis)" />
            <text x={x(DOMAIN[1]) - 2} y={y(0) - 6} textAnchor="end" className="fill-muted-foreground text-[11px]">
              w₁
            </text>
            <text x={x(0) + 6} y={y(DOMAIN[1]) + 10} className="fill-muted-foreground text-[11px]">
              w₂
            </text>
            <g clipPath={clipPath}>
              <path d={toPath(budgetShape(penalty, budget), true)} fill="var(--viz-highlight)" fillOpacity={0.3} stroke="var(--viz-highlight)" strokeWidth={2} />
              {LEVELS.map((level) => (
                <path key={level} d={toPath(bowlContour(level))} fill="none" stroke="var(--viz-error)" strokeWidth={1} opacity={0.55} />
              ))}
              {touching > 1e-6 ? <path d={toPath(bowlContour(touching))} fill="none" stroke="var(--viz-error)" strokeWidth={2.2} /> : null}
            </g>
            <path
              d={`M${x(BEST_WEIGHTS.w1) - 5} ${y(BEST_WEIGHTS.w2) - 5} L${x(BEST_WEIGHTS.w1) + 5} ${y(BEST_WEIGHTS.w2) + 5} M${x(BEST_WEIGHTS.w1) + 5} ${y(BEST_WEIGHTS.w2) - 5} L${x(BEST_WEIGHTS.w1) - 5} ${y(BEST_WEIGHTS.w2) + 5}`}
              stroke="var(--viz-error)"
              strokeWidth={2.5}
            />
            <circle cx={x(best.w1)} cy={y(best.w2)} r={6} fill="var(--viz-model)" stroke="var(--background)" strokeWidth={2} />
          </>
        )
      }}
    </Plot>
  )
}

export default function ConstraintShapesExplorer() {
  const [budget, setBudget] = useState(DEFAULT_BUDGET)
  const [cornerZeroSeen, setCornerZeroSeen] = useState(false)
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
    <Playground
      title="Diamond vs. circle"
      description="A model with only two weights. The weights must stay inside the yellow shape. Where do they end up?"
      onReset={() => {
        setBudget(DEFAULT_BUDGET)
        setCornerZeroSeen(false)
      }}
      legend={[
        { label: 'Allowed weights (budget)', color: 'var(--viz-highlight)', shape: 'area' },
        { label: 'Equal-loss rings around the best weights (×)', color: 'var(--viz-error)', shape: 'line' },
        { label: 'Chosen weights', color: 'var(--viz-model)', shape: 'circle' },
      ]}
      readout={
        <Readout>
          <p>
            {inside ? (
              <>
                The budget is big enough to hold the best weights (×), so both penalties pick them: w₁ ={' '}
                <Value>{BEST_WEIGHTS.w1.toFixed(2)}</Value>, w₂ = <Value>{BEST_WEIGHTS.w2.toFixed(2)}</Value>. A
                loose budget changes nothing.
              </>
            ) : (
              <>
                L1 picks w₁ = <Value>{l1.w1.toFixed(2)}</Value>, w₂ = <Value>{l1.w2.toFixed(2)}</Value>
                {l1Zero ? ' — the ring first touches the diamond at a corner, so w₂ is exactly zero.' : '.'} L2 picks
                w₁ = <Value>{l2.w1.toFixed(2)}</Value>, w₂ = <Value>{l2.w2.toFixed(2)}</Value>
                {l2Zero ? '.' : ' — the circle has no corners, so both weights shrink but stay above zero.'}
              </>
            )}
          </p>
        </Readout>
      }
      controls={
        <ParamSlider
          className="sm:col-span-2"
          label="Budget"
          description="Smaller means a stronger penalty: the shape shrinks."
          min={0.2}
          max={3.2}
          step={0.1}
          value={budget}
          onChange={change}
          format={(v) => v.toFixed(1)}
          valueText={(v) => `budget ${v.toFixed(1)}`}
        />
      }
      footer={
        <>
          <TryThis done={cornerZeroSeen}>Shrink the budget until L1 sets w₂ to exactly 0 while L2 keeps it.</TryThis>
          <TryThis done={cornerZeroSeen && inside}>Grow the budget back until both shapes contain the ×.</TryThis>
        </>
      }
    >
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-1 text-center">
          <ShapePanel penalty="l1" budget={budget} />
          <p className="text-sm font-semibold">L1: |w₁| + |w₂| ≤ budget</p>
        </div>
        <div className="flex min-w-0 flex-col gap-1 text-center">
          <ShapePanel penalty="l2" budget={budget} />
          <p className="text-sm font-semibold">L2: w₁² + w₂² ≤ budget²</p>
        </div>
      </div>
    </Playground>
  )
}
