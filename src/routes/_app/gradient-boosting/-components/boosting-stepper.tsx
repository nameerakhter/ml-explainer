import * as d3 from 'd3'
import { useMemo, useState } from 'react'

import {
  Legend,
  ParamSlider,
  PlotAxes,
  Readout,
  SWATCH,
  TryThis,
  TryThisList,
} from '../../-track-supervised'

import { InteractivePanel } from '@/components/ml-explainer'
import { Button } from '@/components/ui/button'
import { predictBoosting, trainBoosting } from '@/lib/ml/boosting'
import { FUEL_SPEED_RANGE, FUEL_TEST, FUEL_TRAIN, FUEL_USE_RANGE } from '@/lib/ml/datasets/fuel'
import { predictRegressionTree, type RegressionNode } from '@/lib/ml/trees'

const MAX_ROUNDS = 100
const W = 480
const M = { top: 12, right: 16, bottom: 44, left: 50 }
const TOP_H = 260
const RES_H = 190
const LOSS_H = 170

const x = d3.scaleLinear().domain([FUEL_SPEED_RANGE.min, FUEL_SPEED_RANGE.max]).range([M.left, W - M.right])
const yFuel = d3.scaleLinear().domain([FUEL_USE_RANGE.min, FUEL_USE_RANGE.max]).range([TOP_H - M.bottom, M.top])
const yRes = d3.scaleLinear().domain([-2, 3.2]).range([RES_H - M.bottom, M.top])
const xRound = d3.scaleLinear().domain([0, MAX_ROUNDS]).range([M.left, W - M.right])
const yLoss = d3.scaleLinear().domain([0, 1.8]).range([LOSS_H - M.bottom, M.top])

const XS = d3.range(FUEL_SPEED_RANGE.min, FUEL_SPEED_RANGE.max + 0.001, 0.25)

function pathOf(f: (v: number) => number, y: d3.ScaleLinear<number, number>) {
  return d3.line<number>().x((v) => x(v)).y((v) => y(f(v)))(XS) ?? ''
}

function describeTree(tree: RegressionNode, rate: number) {
  if (!tree.split || !tree.left || !tree.right) return `adds ${(rate * tree.value).toFixed(2)} L everywhere`
  const t = tree.split.threshold.toFixed(1)
  const a = rate * tree.left.value
  const b = rate * tree.right.value
  const sign = (v: number) => (v >= 0 ? `+${v.toFixed(2)}` : v.toFixed(2))
  if (!tree.left.split && !tree.right.split) {
    return `asks “speed ≤ ${t} km/h?” and adds ${sign(a)} L for yes, ${sign(b)} L for no`
  }
  return `first asks “speed ≤ ${t} km/h?”, then one more question on each side`
}

/** Step through boosting rounds: each new small tree is fitted to what is still wrong. */
export default function BoostingStepper() {
  const [round, setRound] = useState(0)
  const [rate, setRate] = useState(0.3)
  const [depth, setDepth] = useState(1)

  const model = useMemo(
    () => trainBoosting(FUEL_TRAIN, FUEL_TEST, { rounds: MAX_ROUNDS, learningRate: rate, maxDepth: depth }),
    [rate, depth],
  )

  const current = (v: number) => predictBoosting(model, v, round)
  const previous = (v: number) => predictBoosting(model, v, Math.max(0, round - 1))
  const thisRound = round > 0 ? model.rounds[round - 1] : null
  const nextRound = model.rounds[round] ?? null
  // Bottom chart: the residuals the shown tree was fitted to. At round 0, preview round 1.
  const shown = thisRound ?? nextRound
  const trainMse = thisRound ? thisRound.trainMse : model.baseTrainMse
  const testMse = thisRound ? thisRound.testMse : model.baseTestMse

  const lossLine = (pick: 'trainMse' | 'testMse') =>
    d3
      .line<number>()
      .x((_, i) => xRound(i))
      .y((v) => yLoss(Math.min(1.8, v)))([
      pick === 'trainMse' ? model.baseTrainMse : model.baseTestMse,
      ...model.rounds.map((r) => r[pick]),
    ]) ?? ''
  const bestTestRound = model.rounds.reduce(
    (best, r, i) => (r.testMse < best.mse ? { mse: r.testMse, round: i + 1 } : best),
    { mse: model.baseTestMse, round: 0 },
  )

  return (
    <InteractivePanel
      title="Boost, one round at a time"
      description="Start from the average. Each round, a small tree learns what is still wrong, and a fraction of it is added."
    >
      <div className="grid gap-5">
        <Legend
          items={[
            { label: 'Training trip', swatch: SWATCH.dot('var(--ml-class-0)') },
            { label: 'New trip (not used)', swatch: SWATCH.ring('var(--ml-support-vector)') },
            { label: 'Model now', swatch: SWATCH.line('var(--ml-regression-line)') },
            { label: 'Model one round ago', swatch: SWATCH.line('var(--muted-foreground)', true) },
          ]}
        />
        <svg viewBox={`0 0 ${W} ${TOP_H}`} className="h-auto w-full" role="img" aria-label={`Boosted model after ${round} rounds. Training error ${trainMse.toFixed(3)}.`}>
          <PlotAxes x={x} y={yFuel} xLabel="Speed (km/h)" yLabel="Fuel (L/100 km)" />
          {round > 0 ? <path d={pathOf(previous, yFuel)} fill="none" stroke="var(--muted-foreground)" strokeWidth={1.5} strokeDasharray="5 4" /> : null}
          <path d={pathOf(current, yFuel)} fill="none" stroke="var(--ml-regression-line)" strokeWidth={3} />
          {FUEL_TEST.map((p) => (
            <circle key={`t${p.x}`} cx={x(p.x)} cy={yFuel(p.y)} r={4.5} fill="var(--background)" stroke="var(--ml-support-vector)" strokeWidth={2.25} />
          ))}
          {FUEL_TRAIN.map((p) => (
            <circle key={p.x} cx={x(p.x)} cy={yFuel(p.y)} r={5.5} fill="var(--ml-class-0)" stroke="var(--background)" strokeWidth={1.25} />
          ))}
        </svg>

        <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
          <ParamSlider
            label="Round (trees added so far)"
            value={round}
            min={0}
            max={MAX_ROUNDS}
            step={1}
            onChange={setRound}
            valueText={`${round} trees`}
          />
          <div className="flex items-end gap-2">
            <Button size="sm" variant="outline" disabled={round === 0} onClick={() => setRound(0)}>
              Reset
            </Button>
            <Button size="sm" disabled={round === MAX_ROUNDS} onClick={() => setRound((r) => Math.min(MAX_ROUNDS, r + 1))}>
              Add one tree
            </Button>
          </div>
        </div>

        <figure className="grid gap-1">
          <figcaption className="text-muted-foreground text-xs">
            {thisRound ? `Round ${round}: ` : 'Round 1 (preview): '}the leftover errors (bars) and the small tree fitted to them (step line).
          </figcaption>
          <Legend
            items={[
              { label: 'Leftover error (actual − model)', swatch: SWATCH.line('var(--ml-residual)') },
              { label: 'New tree’s fit', swatch: SWATCH.line('var(--ml-accent)') },
            ]}
          />
          <svg viewBox={`0 0 ${W} ${RES_H}`} className="h-auto w-full" role="img" aria-label="Residuals and the new tree fitted to them.">
            <PlotAxes x={x} y={yRes} xLabel="Speed (km/h)" yLabel="Error (L)" yTicks={4} />
            <line x1={x.range()[0]} x2={x.range()[1]} y1={yRes(0)} y2={yRes(0)} stroke="var(--ml-axis)" />
            {shown
              ? FUEL_TRAIN.map((p, i) => (
                <line key={p.x} x1={x(p.x)} x2={x(p.x)} y1={yRes(0)} y2={yRes(shown.residuals[i])} stroke="var(--ml-residual)" strokeWidth={5} strokeLinecap="round" />
              ))
              : null}
            {shown ? (
              <path d={pathOf((v) => predictRegressionTree(shown.tree, [v]), yRes)} fill="none" stroke="var(--ml-accent)" strokeWidth={2.5} />
            ) : null}
          </svg>
        </figure>

        <div className="grid gap-4 sm:grid-cols-2">
          <ParamSlider
            label="Learning rate (how much of each tree to add)"
            value={rate}
            min={0.05}
            max={1}
            step={0.05}
            onChange={setRate}
            display={rate.toFixed(2)}
          />
          <ParamSlider
            label="Tree depth (questions per tree)"
            value={depth}
            min={1}
            max={3}
            step={1}
            onChange={setDepth}
            valueText={depth === 1 ? 'depth 1, a stump with one question' : `depth ${depth}`}
          />
        </div>

        <figure className="grid gap-1">
          <figcaption className="text-muted-foreground text-xs">Error (MSE) after each round.</figcaption>
          <Legend
            items={[
              { label: 'Training trips', swatch: SWATCH.line('var(--ml-class-0)') },
              { label: 'New trips', swatch: SWATCH.line('var(--ml-support-vector)', true) },
            ]}
          />
          <svg viewBox={`0 0 ${W} ${LOSS_H}`} className="h-auto w-full" role="img" aria-label={`Error curves. Lowest error on new trips is ${bestTestRound.mse.toFixed(3)} after ${bestTestRound.round} rounds.`}>
            <PlotAxes x={xRound} y={yLoss} xLabel="Round" yLabel="MSE" yTicks={3} />
            <path d={lossLine('trainMse')} fill="none" stroke="var(--ml-class-0)" strokeWidth={2.5} />
            <path d={lossLine('testMse')} fill="none" stroke="var(--ml-support-vector)" strokeWidth={2.5} strokeDasharray="6 4" />
            <line x1={xRound(round)} x2={xRound(round)} y1={yLoss.range()[0]} y2={yLoss.range()[1]} stroke="var(--foreground)" strokeDasharray="2 3" />
          </svg>
        </figure>

        <Readout>
          {round === 0 ? (
            <>
              Round 0: the model predicts the average, <strong className="font-mono">{model.base.toFixed(2)} L</strong>, at
              every speed. Press “Add one tree”.
            </>
          ) : (
            <>
              Round {round}: the newest tree {describeTree(thisRound!.tree, rate)} (already scaled by the learning rate{' '}
              {rate.toFixed(2)}).
            </>
          )}{' '}
          Error on training trips: <strong className="font-mono">{trainMse.toFixed(3)}</strong>. On new trips:{' '}
          <strong className="font-mono">{testMse.toFixed(3)}</strong>. With these settings, new trips are predicted best after{' '}
          {bestTestRound.round} rounds ({bestTestRound.mse.toFixed(3)}).
        </Readout>

        <TryThisList>
          <TryThis done={round >= 3}>Add 3 trees one by one. Watch each bar chart shrink.</TryThis>
          <TryThis done={trainMse < 0.1}>Get the training error under 0.100.</TryThis>
          <TryThis done={rate >= 1 && round >= 50}>
            Set the learning rate to 1.00 and go to round 50 or later. Compare the error on new trips with a rate of 0.30.
          </TryThis>
        </TryThisList>
      </div>
    </InteractivePanel>
  )
}
