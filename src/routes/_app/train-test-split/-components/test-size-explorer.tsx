import { ShuffleIcon } from 'lucide-react'
import { useState } from 'react'

import { Playground, Readout, TryThis, Value } from '@/components/lesson'
import { Button } from '@/components/ui/button'
import { ParamSlider, Plot } from '@/components/viz'
import { NOTEBOOK_DAYS } from '@/lib/ml/datasets/ice-cream-sales'
import { gradeOneSplit } from '@/lib/ml/train-test-split'

const FRACTIONS = [10, 20, 30, 40, 50] as const
type Percent = (typeof FRACTIONS)[number]

const MAX_MISS = 80

type History = Record<Percent, number[]>

const EMPTY: History = { 10: [], 20: [], 30: [], 40: [], 50: [] }

export default function TestSizeExplorer() {
  const [percent, setPercent] = useState<Percent>(10)
  const [history, setHistory] = useState<History>(EMPTY)
  const [nextSeed, setNextSeed] = useState(100)

  const total = NOTEBOOK_DAYS.length
  const testCount = Math.round((total * percent) / 100)
  const trainCount = total - testCount
  const grades = history[percent]

  function reshuffle(times: number) {
    const fresh = Array.from({ length: times }, (_, i) => gradeOneSplit(percent / 100, nextSeed + i).testMiss)
    setHistory((h) => ({ ...h, [percent]: [...h[percent], ...fresh] }))
    setNextSeed((s) => s + times)
  }

  function reset() {
    setHistory(EMPTY)
    setPercent(10)
    setNextSeed(100)
  }

  const low = grades.length ? Math.min(...grades) : 0
  const high = grades.length ? Math.max(...grades) : 0

  return (
    <Playground
      title="How steady is the exam grade?"
      description="Each reshuffle makes a new random split (cold, mild and hot days in both parts), trains the smooth curve on the training days and grades it on the test days."
      onReset={reset}
      legend={[
        { label: 'One exam grade (one random split)', color: 'var(--viz-highlight)', shape: 'circle' },
        { label: 'Range of grades for that test size', color: 'var(--viz-highlight)', shape: 'area' },
      ]}
      readout={
        <Readout>
          <p>
            {grades.length === 0 ? (
              <>Press Reshuffle to make a random split and grade the model on its {testCount} test days.</>
            ) : grades.length === 1 ? (
              <>
                With {testCount} test days, this split gives an exam grade of{' '}
                <Value>{grades[0].toFixed(0)} cups</Value>. Reshuffle again: does the grade stay put?
              </>
            ) : (
              <>
                With {testCount} test days, {grades.length} random splits gave exam grades from{' '}
                <Value>{low.toFixed(0)}</Value> to <Value>{high.toFixed(0)} cups</Value>. Same kind of model,
                same data: the only change is which days landed in the test set.
              </>
            )}
          </p>
        </Readout>
      }
      controls={
        <>
          <ParamSlider
            label="Test set size"
            description={`${testCount} test days, ${trainCount} training days.`}
            min={10}
            max={50}
            step={10}
            value={percent}
            onChange={(value) => setPercent(value as Percent)}
            format={(v) => `${v}%`}
            valueText={(v) => `${v} percent: ${Math.round((total * v) / 100)} test days`}
          />
          <div className="flex flex-wrap items-end gap-2">
            <Button variant="outline" size="sm" icon={<ShuffleIcon aria-hidden />} onClick={() => reshuffle(1)}>
              Reshuffle
            </Button>
            <Button variant="outline" size="sm" onClick={() => reshuffle(10)}>
              Reshuffle 10×
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setHistory(EMPTY)}>
              Clear dots
            </Button>
          </div>
        </>
      }
      footer={
        <>
          <TryThis done={history[10].length >= 10}>Reshuffle at least 10 times with a 10% test set (4 days).</TryThis>
          <TryThis done={history[40].length >= 10 || history[50].length >= 10}>
            Reshuffle at least 10 times with a 40% or 50% test set.
          </TryThis>
          <TryThis done={history[10].length >= 10 && (history[40].length >= 10 || history[50].length >= 10)}>
            Compare the two rows. Which test size gives a steadier grade?
          </TryThis>
        </>
      }
    >
      <Plot
        label="Exam grades from many random splits, one row per test-set size"
        xDomain={[0, MAX_MISS]}
        yDomain={[0, FRACTIONS.length]}
        xLabel="Exam grade: typical miss on test days (cups)"
        yTickFormat={() => ''}
        yTicks={1}
        grid={false}
        margin={{ left: 64 }}
        aspectRatio={2.2}
        minHeight={210}
      >
        {({ x, y, margin, innerWidth }) => (
          <>
            {FRACTIONS.map((p, index) => {
              const row = history[p]
              const cy = y(FRACTIONS.length - index - 0.5)
              const rowHeight = Math.abs(y(0) - y(1))
              const lo = x(Math.min(MAX_MISS, Math.min(...row)))
              const hi = x(Math.min(MAX_MISS, Math.max(...row)))
              return (
                <g key={p}>
                  <rect
                    x={margin.left}
                    y={cy - rowHeight / 2}
                    width={innerWidth}
                    height={rowHeight}
                    fill={p === percent ? 'var(--muted)' : 'transparent'}
                  />
                  <text x={margin.left - 8} y={cy} dy="0.32em" textAnchor="end" className="fill-muted-foreground text-[11px]">
                    {Math.round((total * p) / 100)} days
                  </text>
                  {row.length > 1 ? (
                    <rect x={lo} y={cy - 7} width={hi - lo} height={14} rx={7} fill="var(--viz-highlight)" opacity={0.2} />
                  ) : null}
                  {row.map((grade, i) => (
                    <circle key={i} cx={x(Math.min(MAX_MISS, grade))} cy={cy} r={3.5} fill="var(--viz-highlight)" opacity={0.75} />
                  ))}
                </g>
              )
            })}
          </>
        )}
      </Plot>
    </Playground>
  )
}
