import * as d3 from 'd3'
import { RotateCcwIcon, ShuffleIcon } from 'lucide-react'
import { useState } from 'react'

import { Axes, Legend, Num, Readout, TryThis, useChartWidth } from '../-track-kit'

import { InteractivePanel } from '@/components/ml-explainer'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { NOTEBOOK_DAYS } from '@/lib/ml/datasets/ice-cream-sales'
import { gradeOneSplit } from '@/lib/ml/train-test-split'

const FRACTIONS = [10, 20, 30, 40, 50] as const
type Percent = (typeof FRACTIONS)[number]

const ROW_HEIGHT = 34
const MARGIN = { top: 12, right: 16, bottom: 44, left: 64 }
const HEIGHT = MARGIN.top + MARGIN.bottom + ROW_HEIGHT * FRACTIONS.length
const MAX_MISS = 80

type History = Record<Percent, number[]>

const EMPTY: History = { 10: [], 20: [], 30: [], 40: [], 50: [] }

export default function TestSizeExplorer() {
  const [ref, width] = useChartWidth()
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

  const x = d3.scaleLinear().domain([0, MAX_MISS]).range([MARGIN.left, width - MARGIN.right])
  const rowY = (p: Percent) => MARGIN.top + ROW_HEIGHT * (FRACTIONS.indexOf(p) + 0.5)
  const yAxis = d3.scaleLinear().domain([0, 1]).range([HEIGHT - MARGIN.bottom, MARGIN.top])

  const low = grades.length ? Math.min(...grades) : 0
  const high = grades.length ? Math.max(...grades) : 0

  return (
    <InteractivePanel
      title="How steady is the exam grade?"
      description="Each reshuffle makes a new random split, trains the smooth curve on the training days and grades it on the test days."
    >
      <div className="grid gap-4">
        <Legend
          items={[
            { label: 'One exam grade (one random split)', color: 'var(--ml-class-1)', shape: 'circle' },
            { label: 'Range of grades for that test size', color: 'var(--ml-class-1)', shape: 'band' },
          ]}
        />
        <div ref={ref} className="min-w-0 overflow-hidden">
          <svg width={width} height={HEIGHT} role="img" aria-label="Exam grades from many random splits, one row per test-set size">
            <Axes x={x} y={yAxis} xLabel="Exam grade: typical miss on test days (cups)" yTicks={[]} grid={false} />
            {FRACTIONS.map((p) => {
              const row = history[p]
              const cy = rowY(p)
              return (
                <g key={p}>
                  <rect
                    x={MARGIN.left}
                    y={cy - ROW_HEIGHT / 2}
                    width={width - MARGIN.left - MARGIN.right}
                    height={ROW_HEIGHT}
                    fill={p === percent ? 'var(--muted)' : 'transparent'}
                  />
                  <text x={MARGIN.left - 8} y={cy + 4} textAnchor="end" className="fill-muted-foreground text-[11px]">
                    {Math.round((total * p) / 100)} days
                  </text>
                  {row.length > 1 ? (
                    <rect
                      x={x(Math.min(MAX_MISS, Math.min(...row)))}
                      y={cy - 7}
                      width={x(Math.min(MAX_MISS, Math.max(...row))) - x(Math.min(MAX_MISS, Math.min(...row)))}
                      height={14}
                      rx={7}
                      fill="var(--ml-class-1)"
                      opacity={0.18}
                    />
                  ) : null}
                  {row.map((grade, i) => (
                    <circle
                      key={i}
                      cx={x(Math.min(MAX_MISS, grade))}
                      cy={cy}
                      r={3.5}
                      fill="var(--ml-class-1)"
                      opacity={0.7}
                    />
                  ))}
                </g>
              )
            })}
          </svg>
        </div>

        <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-end">
          <div className="space-y-2">
            <label htmlFor="test-size" className="block text-sm font-medium">
              Test set size: <Num>{percent}%</Num> ({testCount} test days, {trainCount} training days)
            </label>
            <Slider
              id="test-size"
              min={10}
              max={50}
              step={10}
              value={[percent]}
              onValueChange={([value]) => setPercent(value as Percent)}
              aria-valuetext={`${percent} percent, ${testCount} test days`}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" icon={<ShuffleIcon aria-hidden />} onClick={() => reshuffle(1)}>
              Reshuffle
            </Button>
            <Button variant="outline" size="sm" onClick={() => reshuffle(10)}>
              Reshuffle 10×
            </Button>
            <Button variant="ghost" size="sm" icon={<RotateCcwIcon aria-hidden />} onClick={() => setHistory(EMPTY)}>
              Clear
            </Button>
          </div>
        </div>

        <Readout>
          {grades.length === 0 ? (
            <>Press Reshuffle to make a random split and grade the model on its {testCount} test days.</>
          ) : grades.length === 1 ? (
            <>
              With {testCount} test days, this split gives an exam grade of{' '}
              <Num>{grades[0].toFixed(0)} cups</Num>. Reshuffle again: does the grade stay put?
            </>
          ) : (
            <>
              With {testCount} test days, {grades.length} random splits gave exam grades from{' '}
              <Num>{low.toFixed(0)}</Num> to <Num>{high.toFixed(0)} cups</Num>. Same model, same data:
              the only change is which days landed in the test set.
            </>
          )}
        </Readout>

        <TryThis
          goals={[
            { label: 'Reshuffle at least 10 times with a 10% test set (4 days).', done: history[10].length >= 10 },
            { label: 'Reshuffle at least 10 times with a 40% or 50% test set.', done: history[40].length >= 10 || history[50].length >= 10 },
            {
              label: 'Compare the two rows. Which test size gives a steadier grade?',
              done: history[10].length >= 10 && (history[40].length >= 10 || history[50].length >= 10),
            },
          ]}
        />
      </div>
    </InteractivePanel>
  )
}
