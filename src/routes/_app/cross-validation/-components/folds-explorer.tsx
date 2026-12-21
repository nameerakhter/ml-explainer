import { useState } from 'react'

import { Playground, Readout, TryThis, Value } from '@/components/lesson'
import { DataPoint, ParamSlider, Plot, PlotFunction, StepControls, useStepLoop } from '@/components/viz'
import { CV_DAYS, crossValidate } from '@/lib/ml/cross-validation'
import { TEMP_MAX, TEMP_MIN } from '@/lib/ml/datasets/ice-cream-sales'
import { cn } from '@/lib/utils'

const DEFAULT_K = 5
const DEFAULT_DEGREE = 3
const SEED = 1
const Y_MAX = 380

export default function FoldsExplorer() {
  const [k, setK] = useState(DEFAULT_K)
  const [degree, setDegree] = useState(DEFAULT_DEGREE)
  const [round, setRound] = useState(0)
  const [speed, setSpeed] = useState(1)
  const [finishedK, setFinishedK] = useState<number[]>([])

  const cv = crossValidate(CV_DAYS, degree, k, SEED)
  const finished = round >= k
  const current = round > 0 ? cv.folds[round - 1] : null
  const scored = cv.folds.slice(0, round)
  const average = scored.length ? scored.reduce((sum, f) => sum + f.miss, 0) / scored.length : 0
  const heldOut = new Set(current?.validationRows ?? [])
  const maxMiss = Math.max(60, ...cv.folds.map((f) => f.miss))

  function advance() {
    const next = Math.min(k, round + 1)
    setRound(next)
    if (next >= k) setFinishedK((list) => (list.includes(k) ? list : [...list, k]))
    return next < k
  }

  const { playing, setPlaying } = useStepLoop({ onTick: advance, speed, intervalMs: 900 })

  function restart(nextK = k) {
    setPlaying(false)
    setRound(0)
    setK(nextK)
  }

  function reset() {
    restart(DEFAULT_K)
    setDegree(DEFAULT_DEGREE)
    setFinishedK([])
  }

  const worst = scored.length ? scored.reduce((a, b) => (b.miss > a.miss ? b : a)) : null
  const best = scored.length ? scored.reduce((a, b) => (b.miss < a.miss ? b : a)) : null

  return (
    <Playground
      title="Rotate the exam"
      description="Press Play. Each round holds out a different group of days (a fold), trains on the rest, and grades the model on the held-out days."
      onReset={reset}
      legend={[
        { label: 'Training day this round', color: 'var(--viz-data)', shape: 'circle' },
        { label: 'Held-out day this round', color: 'var(--viz-highlight)', shape: 'square' },
        { label: 'Model trained this round', color: 'var(--viz-model)', shape: 'line' },
        { label: 'Miss on a held-out day', color: 'var(--viz-error)', shape: 'dashed' },
      ]}
      readout={
        <Readout>
          <p>
            {!current ? (
              <>
                {CV_DAYS.length} days, split into <Value>{k}</Value> folds of about {Math.floor(CV_DAYS.length / k)}{' '}
                {Math.floor(CV_DAYS.length / k) === 1 ? 'day' : 'days'}. Press Play or Step to start round 1.
              </>
            ) : (
              <>
                Round <Value>{round}</Value> of {k}: the model trains on{' '}
                <Value>{current.trainRows.length} days</Value> and is graded on the{' '}
                <Value>{current.validationRows.length}</Value> held-out{' '}
                {current.validationRows.length === 1 ? 'day' : 'days'}. Its typical miss there is{' '}
                <Value>{current.miss.toFixed(0)} cups</Value>.{' '}
                {finished ? (
                  <>
                    Every day has been held out once. The cross-validation score is the average:{' '}
                    <Value>{average.toFixed(0)} cups</Value>.
                    {worst && best && worst.miss > 2 * best.miss
                      ? ` One round alone would say anything from ${best.miss.toFixed(0)} to ${worst.miss.toFixed(0)} cups. The average is steadier.`
                      : ''}
                  </>
                ) : (
                  <>
                    Average so far: <Value>{average.toFixed(0)} cups</Value>.
                  </>
                )}
              </>
            )}
          </p>
        </Readout>
      }
      controls={
        <>
          <StepControls
            className="sm:col-span-2"
            playing={playing}
            onPlayingChange={(next) => {
              if (next && finished) setRound(0)
              setPlaying(next)
            }}
            onStep={() => {
              if (finished) setRound(0)
              else advance()
            }}
            onReset={() => restart()}
            step={round}
            speed={speed}
            onSpeedChange={setSpeed}
          />
          <ParamSlider
            label="Number of folds (k)"
            description="More folds: each round trains on more days, but you train k times."
            min={2}
            max={20}
            step={1}
            value={k}
            onChange={(next) => restart(next)}
            valueText={(v) => (v === 20 ? '20 folds, one day each' : `${v} folds`)}
          />
          <ParamSlider
            label="Degree of the curve"
            description="The same curve type in every round."
            min={1}
            max={8}
            step={1}
            value={degree}
            onChange={(next) => {
              setPlaying(false)
              setRound(0)
              setDegree(next)
            }}
            valueText={(v) => `degree ${v}`}
          />
        </>
      }
      footer={
        <>
          <TryThis done={finishedK.includes(5)}>Play all 5 rounds with k = 5. Which round gives the worst grade?</TryThis>
          <TryThis done={finishedK.some((v) => v !== 5)}>Pick a different k and play all its rounds.</TryThis>
          <TryThis done={finishedK.includes(2)}>Try k = 2. Each round now trains on only half the days.</TryThis>
        </>
      }
    >
      <div className="flex flex-col gap-6">
        <div
          role="group"
          aria-label="The 20 days, with the held-out days of this round marked"
          className="grid grid-cols-10 gap-1.5"
        >
          {CV_DAYS.map((day, row) => {
            const out = heldOut.has(row)
            return (
              <div
                key={row}
                title={`Day ${row + 1}: ${day.temp.toFixed(1)} °C, ${day.sales} cups`}
                aria-label={`Day ${row + 1}, ${out ? 'held out this round' : current ? 'used for training' : 'not assigned yet'}`}
                className={cn(
                  'tabular flex h-8 items-center justify-center rounded-md text-xs font-medium transition-colors',
                  out ? 'bg-viz-highlight text-foreground ring-2 ring-foreground/70' : 'bg-muted text-muted-foreground',
                )}
              >
                {out ? '▣' : row + 1}
              </div>
            )
          })}
        </div>

        <Plot
          label={`Degree ${degree} curve trained in round ${Math.max(1, round)} of ${k}`}
          xDomain={[TEMP_MIN, TEMP_MAX]}
          yDomain={[-40, 420]}
          xLabel="Temperature (°C)"
          yLabel="Cups sold"
        >
          {({ x, y }) => (
            <>
              {current ? <PlotFunction fn={(t) => Math.max(-200, Math.min(800, current.fit.predict(t)))} samples={200} /> : null}
              {CV_DAYS.map((day, row) =>
                heldOut.has(row) ? (
                  <g key={row}>
                    <line
                      x1={x(day.temp)}
                      x2={x(day.temp)}
                      y1={y(day.sales)}
                      y2={y(Math.max(-40, Math.min(Y_MAX + 40, current!.fit.predict(day.temp))))}
                      stroke="var(--viz-error)"
                      strokeDasharray="3 3"
                    />
                    <DataPoint x={day.temp} y={day.sales} shape="square" color="var(--viz-highlight)" radius={5.5} />
                  </g>
                ) : (
                  <DataPoint key={row} x={day.temp} y={day.sales} radius={4.5} opacity={current ? 0.85 : 0.6} />
                ),
              )}
            </>
          )}
        </Plot>

        <div className="flex min-w-0 flex-col gap-2">
          <p className="text-sm font-medium">Grade of each round (typical miss in cups, lower is better)</p>
          <Plot
            label={`Grades of the ${k} rounds`}
            xDomain={[0, k]}
            yDomain={[0, Math.ceil(maxMiss / 20) * 20]}
            axes={false}
            grid={false}
            aspectRatio={3}
            minHeight={150}
            margin={{ top: 18, right: 8, bottom: 22, left: 8 }}
          >
            {({ x, y, margin, innerWidth }) => {
              const band = innerWidth / k
              const showLabels = k <= 10
              return (
                <>
                  <line x1={margin.left} x2={margin.left + innerWidth} y1={y(0)} y2={y(0)} stroke="var(--viz-axis)" />
                  {cv.folds.map((fold, i) => {
                    const done = i < round
                    const barX = x(i) + band * 0.15
                    const barW = band * 0.7
                    return (
                      <g key={i}>
                        <rect
                          x={barX}
                          width={barW}
                          y={done ? y(fold.miss) : y(0) - 2}
                          height={done ? Math.max(1, y(0) - y(fold.miss)) : 2}
                          rx={2}
                          fill={i === round - 1 ? 'var(--viz-highlight)' : 'var(--viz-model)'}
                          opacity={done ? 1 : 0.25}
                        />
                        {done && showLabels ? (
                          <text x={barX + barW / 2} y={y(fold.miss) - 4} textAnchor="middle" className="tabular fill-foreground text-[10px]">
                            {fold.miss.toFixed(0)}
                          </text>
                        ) : null}
                        {showLabels ? (
                          <text x={barX + barW / 2} y={y(0) + 14} textAnchor="middle" className="fill-muted-foreground text-[10px]">
                            {i + 1}
                          </text>
                        ) : null}
                      </g>
                    )
                  })}
                  {round > 0 ? (
                    <g>
                      <line x1={margin.left} x2={margin.left + innerWidth} y1={y(average)} y2={y(average)} stroke="var(--viz-error)" strokeDasharray="5 4" strokeWidth={2} />
                      <text x={margin.left + innerWidth} y={y(average) - 5} textAnchor="end" className="tabular fill-foreground text-[11px] font-semibold">
                        average {average.toFixed(0)}
                      </text>
                    </g>
                  ) : null}
                </>
              )
            }}
          </Plot>
        </div>
      </div>
    </Playground>
  )
}
