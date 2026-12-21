import { EyeIcon, EyeOffIcon, ShuffleIcon } from 'lucide-react'
import { useState } from 'react'

import { Playground, Readout, TryThis, Value } from '@/components/lesson'
import { Button } from '@/components/ui/button'
import { DataPoint, Plot, PlotFunction } from '@/components/viz'
import { TEMP_MAX, TEMP_MIN } from '@/lib/ml/datasets/ice-cream-sales'
import { fitMemorizer, fitSmoothCurve, splitNotebook, typicalMiss } from '@/lib/ml/train-test-split'
import { cn } from '@/lib/utils'

type ModelKind = 'smooth' | 'memorizer'

const MODEL_LABEL: Record<ModelKind, string> = {
  smooth: 'Smooth curve',
  memorizer: 'Memorizer',
}

const Y_MAX = 380
const DEFAULT_SEED = 10

export default function HomeworkVsExam() {
  const [model, setModel] = useState<ModelKind>('smooth')
  const [revealed, setRevealed] = useState(false)
  const [seed, setSeed] = useState(DEFAULT_SEED)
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
  const clamp = (value: number) => Math.max(0, Math.min(Y_MAX, value))
  const testWinner = scores.smooth.test <= scores.memorizer.test ? 'smooth' : 'memorizer'

  function pickModel(next: ModelKind) {
    setModel(next)
    if (next === 'memorizer') setSeenMemorizer(true)
  }

  function reshuffle() {
    setSeed((s) => s + 1)
    if (revealed) setShufflesAfterReveal((n) => n + 1)
  }

  function reset() {
    setModel('smooth')
    setRevealed(false)
    setSeed(DEFAULT_SEED)
    setSeenMemorizer(false)
    setShufflesAfterReveal(0)
  }

  return (
    <Playground
      title="Homework grade vs. exam grade"
      description="30 days are the homework (training days). 10 days are hidden for the exam (test days)."
      onReset={reset}
      legend={[
        { label: 'Training day (the model sees it)', color: 'var(--viz-data)', shape: 'circle' },
        { label: 'Test day (hidden from the model)', color: 'var(--viz-highlight)', shape: 'square' },
        { label: `${MODEL_LABEL[model]}’s predictions`, color: 'var(--viz-model)', shape: 'line' },
      ]}
      readout={
        <Readout>
          <p>
            {model === 'memorizer' ? (
              <>
                The memorizer passes through every training day, so its homework miss is{' '}
                <Value>{active.train.toFixed(0)} cups</Value>. A perfect score.{' '}
              </>
            ) : (
              <>
                The smooth curve misses the training days by about <Value>{active.train.toFixed(0)} cups</Value>.
                It does not chase every dot.{' '}
              </>
            )}
            {revealed ? (
              <>
                On the hidden exam days it misses by about <Value>{active.test.toFixed(0)} cups</Value>.{' '}
                {testWinner === 'smooth'
                  ? 'On this split, the smooth curve wins the exam.'
                  : 'On this split the memorizer got lucky and wins the exam. With only 10 exam days, luck matters.'}
              </>
            ) : (
              <>Its exam grade is still unknown. Reveal the test days to find out.</>
            )}
          </p>
        </Readout>
      }
      controls={
        <div className="flex flex-col gap-4 sm:col-span-2">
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
                <tr className="text-left text-xs text-muted-foreground">
                  <th className="py-1 font-medium">Typical miss (cups)</th>
                  <th className="py-1 text-right font-medium">Homework (training days)</th>
                  <th className="py-1 text-right font-medium">Exam (test days)</th>
                </tr>
              </thead>
              <tbody>
                {(['smooth', 'memorizer'] as const).map((kind) => (
                  <tr key={kind} className={cn('border-t', model === kind && 'bg-muted/50')}>
                    <td className="py-1.5 font-medium">{MODEL_LABEL[kind]}</td>
                    <td className="py-1.5 text-right">
                      <Value>{scores[kind].train.toFixed(0)}</Value>
                    </td>
                    <td className="py-1.5 text-right">
                      <Value>{revealed ? scores[kind].test.toFixed(0) : '?'}</Value>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      }
      footer={
        <>
          <TryThis done={seenMemorizer}>Switch to the memorizer. Is its homework score really perfect?</TryThis>
          <TryThis done={revealed}>Reveal the test days. Which model wins the exam?</TryThis>
          <TryThis done={shufflesAfterReveal >= 3}>
            Reshuffle the split 3 times with the test days shown. Does the memorizer ever score 0 on the exam?
          </TryThis>
        </>
      }
    >
      <Plot
        label={`Ice-cream sales against temperature with the ${MODEL_LABEL[model]} model`}
        xDomain={[TEMP_MIN, TEMP_MAX]}
        yDomain={[0, Y_MAX]}
        xLabel="Temperature (°C)"
        yLabel="Cups sold"
      >
        {({ x, y }) => (
          <>
            <PlotFunction fn={(t) => clamp(models[model](t))} samples={200} />
            {train.map((day, i) => (
              <DataPoint key={`tr${i}`} x={day.temp} y={day.sales} radius={5} opacity={0.85} />
            ))}
            {revealed
              ? test.map((day, i) => (
                  <g key={`te${i}`}>
                    <line
                      x1={x(day.temp)}
                      x2={x(day.temp)}
                      y1={y(day.sales)}
                      y2={y(clamp(models[model](day.temp)))}
                      stroke="var(--viz-error)"
                      strokeDasharray="3 3"
                    />
                    <DataPoint x={day.temp} y={day.sales} shape="square" color="var(--viz-highlight)" radius={5.5} />
                  </g>
                ))
              : test.map((day, i) => (
                  <text
                    key={`q${i}`}
                    x={x(day.temp)}
                    y={y(8)}
                    textAnchor="middle"
                    className="fill-viz-highlight text-xs font-semibold"
                  >
                    ?
                  </text>
                ))}
          </>
        )}
      </Plot>
    </Playground>
  )
}
