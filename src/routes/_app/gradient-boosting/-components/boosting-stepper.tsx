import { useMemo, useState } from 'react'

import { Playground, Readout, TryThis, Value } from '@/components/lesson'
import { Button } from '@/components/ui/button'
import { DataPoint, Legend, ParamSlider, Plot, PlotFunction } from '@/components/viz'
import { predictBoosting, trainBoosting } from '@/lib/ml/boosting'
import { FUEL_SPEED_RANGE, FUEL_TEST, FUEL_TRAIN, FUEL_USE_RANGE } from '@/lib/ml/datasets/fuel'
import { predictRegressionTree, type RegressionNode } from '@/lib/ml/trees'

const MAX_ROUNDS = 100
const SPEED_DOMAIN: [number, number] = [FUEL_SPEED_RANGE.min, FUEL_SPEED_RANGE.max]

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

  const bestTestRound = model.rounds.reduce(
    (best, r, i) => (r.testMse < best.mse ? { mse: r.testMse, round: i + 1 } : best),
    { mse: model.baseTestMse, round: 0 },
  )

  return (
    <Playground
      title="Boost, one round at a time"
      description="Start from the average. Each round, a small tree learns what is still wrong, and a fraction of it is added."
      legend={[
        { label: 'Training trip', color: 'var(--viz-data)' },
        { label: 'New trip (not used)', color: 'var(--viz-highlight)', shape: 'ring' },
        { label: 'Model now', color: 'var(--viz-model)', shape: 'line' },
        { label: 'Model one round ago', color: 'var(--muted-foreground)', shape: 'dashed' },
      ]}
      onReset={() => {
        setRound(0)
        setRate(0.3)
        setDepth(1)
      }}
      readout={
        <Readout>
          <p>
            {round === 0 ? (
              <>
                Round 0: the model predicts the average, <Value>{model.base.toFixed(2)} L</Value>, at every speed. Press
                “Add one tree”.
              </>
            ) : (
              <>
                Round {round}: the newest tree {describeTree(thisRound!.tree, rate)} (already scaled by the learning rate{' '}
                {rate.toFixed(2)}).
              </>
            )}{' '}
            Error on training trips: <Value>{trainMse.toFixed(3)}</Value>. On new trips: <Value>{testMse.toFixed(3)}</Value>.
            With these settings, new trips are predicted best after {bestTestRound.round} rounds (
            {bestTestRound.mse.toFixed(3)}).
          </p>
        </Readout>
      }
      controls={
        <>
          <div className="flex min-w-0 flex-col gap-3 sm:col-span-2">
            <ParamSlider
              label="Round (trees added so far)"
              description="Drag to jump, or add one tree at a time."
              value={round}
              min={0}
              max={MAX_ROUNDS}
              step={1}
              onChange={setRound}
              valueText={(v) => `${v} ${v === 1 ? 'tree' : 'trees'}`}
            />
            <div className="flex gap-2">
              <Button size="sm" disabled={round === MAX_ROUNDS} onClick={() => setRound((r) => Math.min(MAX_ROUNDS, r + 1))}>
                Add one tree
              </Button>
              <Button size="sm" variant="outline" disabled={round === 0} onClick={() => setRound(0)}>
                Back to round 0
              </Button>
            </div>
          </div>
          <ParamSlider
            label="Learning rate (how much of each tree to add)"
            description="Small steps learn slowly but usually generalize better."
            value={rate}
            min={0.05}
            max={1}
            step={0.05}
            onChange={setRate}
            valueText={(v) => `learning rate ${v.toFixed(2)}`}
          />
          <ParamSlider
            label="Tree depth (questions per tree)"
            description="Depth 1 is a stump: one question, two leaves."
            value={depth}
            min={1}
            max={3}
            step={1}
            onChange={setDepth}
            valueText={(v) => (v === 1 ? 'depth 1, a stump with one question' : `depth ${v}`)}
          />
        </>
      }
      footer={
        <>
          <TryThis done={round >= 3}>Add 3 trees one by one. Watch each bar chart shrink.</TryThis>
          <TryThis done={trainMse < 0.1}>Get the training error under 0.100.</TryThis>
          <TryThis done={rate >= 1 && round >= 50}>
            Set the learning rate to 1.00 and go to round 50 or later. Compare the error on new trips with a rate of 0.30.
          </TryThis>
        </>
      }
    >
      <div className="flex min-w-0 flex-col gap-6">
        <Plot
          label={`Boosted model after ${round} rounds. Training error ${trainMse.toFixed(3)}.`}
          xDomain={SPEED_DOMAIN}
          yDomain={[FUEL_USE_RANGE.min, FUEL_USE_RANGE.max]}
          xLabel="Speed (km/h)"
          yLabel="Fuel (L/100 km)"
        >
          {round > 0 ? <PlotFunction fn={previous} color="var(--muted-foreground)" strokeWidth={1.5} dashed samples={240} /> : null}
          <PlotFunction fn={current} color="var(--viz-model)" strokeWidth={3} samples={240} />
          {FUEL_TEST.map((p) => (
            <DataPoint key={`t${p.x}`} x={p.x} y={p.y} color="var(--viz-highlight)" hollow radius={5} />
          ))}
          {FUEL_TRAIN.map((p) => (
            <DataPoint key={p.x} x={p.x} y={p.y} color="var(--viz-data)" />
          ))}
        </Plot>

        <div className="flex min-w-0 flex-col gap-2">
          <p className="text-xs text-muted-foreground">
            {thisRound ? `Round ${round}: ` : 'Round 1 (preview): '}the leftover errors (bars) and the small tree fitted to
            them (step line).
          </p>
          <Legend
            items={[
              { label: 'Leftover error (actual − model)', color: 'var(--viz-error)', shape: 'line' },
              { label: 'New tree’s fit', color: 'var(--viz-gradient)', shape: 'line' },
            ]}
          />
          <Plot
            label="Residuals and the new tree fitted to them."
            xDomain={SPEED_DOMAIN}
            yDomain={[-2, 3.2]}
            xLabel="Speed (km/h)"
            yLabel="Error (L)"
            yTicks={4}
            aspectRatio={2.2}
          >
            {(plot) => (
              <>
                {shown
                  ? FUEL_TRAIN.map((p, i) => (
                      <line
                        key={p.x}
                        x1={plot.x(p.x)}
                        x2={plot.x(p.x)}
                        y1={plot.y(0)}
                        y2={plot.y(shown.residuals[i])}
                        stroke="var(--viz-error)"
                        strokeWidth={5}
                        strokeLinecap="round"
                        aria-hidden="true"
                      />
                    ))
                  : null}
                {shown ? (
                  <PlotFunction fn={(v) => predictRegressionTree(shown.tree, [v])} color="var(--viz-gradient)" samples={240} />
                ) : null}
              </>
            )}
          </Plot>
        </div>

        <div className="flex min-w-0 flex-col gap-2">
          <p className="text-xs text-muted-foreground">Error (MSE) after each round.</p>
          <Legend
            items={[
              { label: 'Training trips', color: 'var(--viz-data)', shape: 'line' },
              { label: 'New trips', color: 'var(--viz-highlight)', shape: 'dashed' },
            ]}
          />
          <Plot
            label={`Error curves. Lowest error on new trips is ${bestTestRound.mse.toFixed(3)} after ${bestTestRound.round} rounds.`}
            xDomain={[0, MAX_ROUNDS]}
            yDomain={[0, 1.8]}
            xLabel="Round"
            yLabel="MSE"
            yTicks={3}
            aspectRatio={2.4}
          >
            {(plot) => {
              const series = (pick: 'trainMse' | 'testMse') =>
                [pick === 'trainMse' ? model.baseTrainMse : model.baseTestMse, ...model.rounds.map((r) => r[pick])]
                  .map((v, i) => `${i === 0 ? 'M' : 'L'}${plot.x(i)},${plot.y(Math.min(1.8, v))}`)
                  .join(' ')
              return (
                <g aria-hidden="true">
                  <path d={series('trainMse')} fill="none" stroke="var(--viz-data)" strokeWidth={2.5} />
                  <path d={series('testMse')} fill="none" stroke="var(--viz-highlight)" strokeWidth={2.5} strokeDasharray="6 4" />
                  <line x1={plot.x(round)} x2={plot.x(round)} y1={plot.margin.top} y2={plot.margin.top + plot.innerHeight} stroke="var(--foreground)" strokeDasharray="2 3" />
                </g>
              )
            }}
          </Plot>
        </div>
      </div>
    </Playground>
  )
}
