import * as d3 from 'd3'
import { EyeIcon, EyeOffIcon, ShuffleIcon } from 'lucide-react'
import { useState } from 'react'

import { Axes, Legend, Num, Readout, SquareMark, TryThis, useChartWidth } from '../-track-kit'

import { InteractivePanel } from '@/components/ml-explainer'
import { Button } from '@/components/ui/button'
import { TEMP_MAX, TEMP_MIN } from '@/lib/ml/datasets/ice-cream-sales'
import { fitMemorizer, fitSmoothCurve, splitNotebook, typicalMiss } from '@/lib/ml/train-test-split'
import { cn } from '@/lib/utils'

const HEIGHT = 280
const MARGIN = { top: 24, right: 16, bottom: 44, left: 44 }

type ModelKind = 'smooth' | 'memorizer'

const MODEL_LABEL: Record<ModelKind, string> = {
  smooth: 'Smooth curve',
  memorizer: 'Memorizer',
}

export default function HomeworkVsExam() {
  const [ref, width] = useChartWidth()
  const [model, setModel] = useState<ModelKind>('smooth')
  const [revealed, setRevealed] = useState(false)
  const [seed, setSeed] = useState(10)
  const [seenMemorizer, setSeenMemorizer] = useState(false)
  const [shufflesAfterReveal, setShufflesAfterReveal] = useState(0)

  const { train, test } = splitNotebook(0.25, seed)
  const models = { smooth: fitSmoothCurve(train), memorizer: fitMemorizer(train) }
  const scores = {
    smooth: { train: typicalMiss(models.smooth, train), test: typicalMiss(models.smooth, test) },
    memorizer: {
      train: typicalMiss(models.memorizer, train),
      test: typicalMiss(models.memorizer, test),
    },
  }
  const active = scores[model]

  const x = d3.scaleLinear().domain([TEMP_MIN, TEMP_MAX]).range([MARGIN.left, width - MARGIN.right])
  const y = d3.scaleLinear().domain([0, 380]).range([HEIGHT - MARGIN.bottom, MARGIN.top])
  const curve = d3.range(TEMP_MIN, TEMP_MAX + 0.01, 0.1).map((t) => [x(t), y(Math.max(0, Math.min(380, models[model](t))))] as [number, number])
  const path = d3.line()(curve) ?? ''

  function pickModel(next: ModelKind) {
    setModel(next)
    if (next === 'memorizer') setSeenMemorizer(true)
  }

  function reshuffle() {
    setSeed((s) => s + 1)
    if (revealed) setShufflesAfterReveal((n) => n + 1)
  }

  const testWinner = scores.smooth.test <= scores.memorizer.test ? 'smooth' : 'memorizer'

  return (
    <InteractivePanel
      title="Homework grade vs. exam grade"
      description="30 days are the homework (training days). 10 days are hidden for the exam (test days)."
    >
      <div className="grid gap-4">
        <Legend
          items={[
            { label: 'Training day (the model sees it)', color: 'var(--ml-class-0)', shape: 'circle' },
            { label: 'Test day (hidden from the model)', color: 'var(--ml-class-1)', shape: 'square' },
            { label: `${MODEL_LABEL[model]}'s predictions`, color: 'var(--ml-regression-line)', shape: 'line' },
          ]}
        />
        <div ref={ref} className="min-w-0 overflow-hidden">
          <svg width={width} height={HEIGHT} role="img" aria-label={`Ice-cream sales against temperature with the ${MODEL_LABEL[model]} model`}>
            <Axes
              x={x}
              y={y}
              xLabel="Temperature (°C)"
              yLabel="Cups sold"
              yTicks={[0, 100, 200, 300]}
            />
            <path d={path} fill="none" stroke="var(--ml-regression-line)" strokeWidth={2.5} />
            {train.map((day, i) => (
              <circle key={`tr${i}`} cx={x(day.temp)} cy={y(day.sales)} r={4.5} fill="var(--ml-class-0)" opacity={0.85} />
            ))}
            {revealed
              ? test.map((day, i) => (
                <g key={`te${i}`}>
                  <line
                    x1={x(day.temp)}
                    x2={x(day.temp)}
                    y1={y(day.sales)}
                    y2={y(Math.max(0, Math.min(380, models[model](day.temp))))}
                    stroke="var(--ml-class-1)"
                    strokeDasharray="3 3"
                  />
                  <SquareMark cx={x(day.temp)} cy={y(day.sales)} color="var(--ml-class-1)" />
                </g>
              ))
              : test.map((day, i) => (
                <text key={`q${i}`} x={x(day.temp)} y={HEIGHT - MARGIN.bottom - 6} textAnchor="middle" className="fill-ml-class-1 text-[11px] font-semibold">
                  ?
                </text>
              ))}
          </svg>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Model" className="flex rounded-lg border p-0.5">
            {(['smooth', 'memorizer'] as const).map((kind) => (
              <button
                key={kind}
                type="button"
                aria-pressed={model === kind}
                onClick={() => pickModel(kind)}
                className={cn(
                  'rounded-md px-3 py-1 text-sm transition-colors',
                  model === kind ? 'bg-primary text-primary-foreground' : 'hover:bg-muted',
                )}
              >
                {MODEL_LABEL[kind]}
              </button>
            ))}
          </div>
          <Button
            variant="outline"
            size="sm"
            icon={revealed ? <EyeOffIcon aria-hidden /> : <EyeIcon aria-hidden />}
            onClick={() => setRevealed((r) => !r)}
          >
            {revealed ? 'Hide test days' : 'Reveal test days'}
          </Button>
          <Button variant="outline" size="sm" icon={<ShuffleIcon aria-hidden />} onClick={reshuffle}>
            Reshuffle split
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-72 text-sm">
            <caption className="sr-only">Typical miss in cups for each model</caption>
            <thead>
              <tr className="text-muted-foreground text-left text-xs">
                <th className="py-1 font-medium">Typical miss (cups)</th>
                <th className="py-1 text-right font-medium">Homework (training days)</th>
                <th className="py-1 text-right font-medium">Exam (test days)</th>
              </tr>
            </thead>
            <tbody>
              {(['smooth', 'memorizer'] as const).map((kind) => (
                <tr key={kind} className={cn('border-t', model === kind && 'bg-muted/50')}>
                  <td className="py-1.5 font-medium">{MODEL_LABEL[kind]}</td>
                  <td className="py-1.5 text-right"><Num>{scores[kind].train.toFixed(0)}</Num></td>
                  <td className="py-1.5 text-right">
                    <Num>{revealed ? scores[kind].test.toFixed(0) : '?'}</Num>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <Readout>
          {model === 'memorizer' ? (
            <>
              The memorizer passes through every training day, so its homework miss is{' '}
              <Num>{active.train.toFixed(0)} cups</Num>. A perfect score.{' '}
            </>
          ) : (
            <>
              The smooth curve misses the training days by about <Num>{active.train.toFixed(0)} cups</Num>.
              It does not chase every dot.{' '}
            </>
          )}
          {revealed ? (
            <>
              On the hidden exam days it misses by about <Num>{active.test.toFixed(0)} cups</Num>.{' '}
              {testWinner === 'smooth'
                ? 'On this split, the smooth curve wins the exam.'
                : 'On this split the memorizer got lucky and wins the exam. With only 10 exam days, luck matters.'}
            </>
          ) : (
            <>Its exam grade is still unknown. Reveal the test days to find out.</>
          )}
        </Readout>

        <TryThis
          goals={[
            { label: 'Switch to the memorizer. Is its homework score really perfect?', done: seenMemorizer },
            { label: 'Reveal the test days. Which model wins the exam?', done: revealed },
            {
              label: 'Reshuffle the split 3 times with the test days shown. Does the memorizer ever score 0 on the exam?',
              done: shufflesAfterReveal >= 3,
            },
          ]}
        />
      </div>
    </InteractivePanel>
  )
}
