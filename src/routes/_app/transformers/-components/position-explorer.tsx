import * as d3 from 'd3'
import { useState } from 'react'

import { Playground, Readout } from '@/components/lesson'
import { Button } from '@/components/ui/button'
import { DataPoint, type MarkerShape, ParamSlider, Plot } from '@/components/viz'
import { distance, positionalEncoding } from '@/lib/ml/transformer'
import { TryThis } from '@/routes/_app/perceptron/-components/kit'

const SIZE = 16
const LAST = 31

const CURVES: { dim: number; label: string; color: string; shape: MarkerShape; dash?: string }[] = [
  { dim: 0, label: 'number 0 (fast sine)', color: 'var(--viz-model)', shape: 'circle' },
  { dim: 1, label: 'number 1 (fast cosine)', color: 'var(--viz-gradient)', shape: 'square', dash: '6 3' },
  { dim: 2, label: 'number 2 (slower sine)', color: 'var(--viz-highlight)', shape: 'triangle' },
  { dim: 4, label: 'number 4 (slowest shown)', color: 'var(--viz-error)', shape: 'diamond', dash: '2 3' },
]

const SAMPLES = d3.range(0, LAST + 0.01, 0.2).map((p) => ({ p, values: positionalEncoding(p, SIZE) }))

export default function PositionExplorer() {
  const [position, setPosition] = useState(0)
  const [pinned, setPinned] = useState(0)

  const vector = positionalEncoding(position, SIZE)
  const gap = distance(vector, positionalEncoding(pinned, SIZE))

  return (
    <Playground
      title="A unique pattern for every position"
      description="Move the position slider. Read the 16 numbers for that position in the strip below the curves."
      legend={CURVES.map(({ label, color, shape }) => ({ label, color, shape }))}
      readout={
        <Readout>
          Position {position} gets number 0 = {vector[0].toFixed(2)} and number 1 ={' '}
          {vector[1].toFixed(2)}.{' '}
          {position === pinned
            ? 'This is also the saved position, so the two patterns are identical.'
            : `Its full 16-number pattern is ${gap.toFixed(2)} away from the pattern of position ${pinned} (0 would mean identical).`}
        </Readout>
      }
      controls={
        <>
          <ParamSlider
            label="Position in the sentence"
            value={position}
            min={0}
            max={LAST}
            step={1}
            onChange={setPosition}
          />
          <div className="flex flex-col items-start gap-1">
            <Button variant="outline" size="sm" onClick={() => setPinned(position)}>
              Save position {position} to compare
            </Button>
            <p className="text-xs text-muted-foreground">Saved now: position {pinned}.</p>
          </div>
        </>
      }
      footer={
        <TryThis
          goals={[
            {
              id: 'lookalike',
              label: 'Find a position after 6 where number 0 is within 0.05 of zero, like position 0.',
              done: position > 6 && Math.abs(vector[0]) < 0.05,
            },
            {
              id: 'compare',
              label: 'Save one position, then compare it with another at least 10 places away.',
              done: Math.abs(position - pinned) >= 10,
            },
          ]}
        />
      }
    >
      <Plot
        label="Positional encoding curves"
        description={`Four of the sixteen numbers, drawn against position. A vertical line marks position ${position}.`}
        xDomain={[0, LAST]}
        yDomain={[-1.15, 1.15]}
        xLabel="position"
        yLabel="value"
        aspectRatio={2}
        maxHeight={320}
      >
        {({ x, y }) => (
          <>
            <line x1={x(position)} x2={x(position)} y1={y(-1.15)} y2={y(1.15)} stroke="var(--foreground)" strokeWidth={1.5} />
            {CURVES.map((curve) => (
              <g key={curve.dim}>
                <path
                  d={
                    d3
                      .line<(typeof SAMPLES)[number]>()
                      .x((s) => x(s.p))
                      .y((s) => y(s.values[curve.dim]))(SAMPLES) ?? ''
                  }
                  fill="none"
                  stroke={curve.color}
                  strokeWidth={2}
                  strokeDasharray={curve.dash}
                />
                <DataPoint x={position} y={vector[curve.dim]} shape={curve.shape} color={curve.color} radius={5} />
              </g>
            ))}
          </>
        )}
      </Plot>
      <p className="mt-4 mb-1 text-sm font-medium">All 16 numbers for position {position}</p>
      <p className="mb-2 text-xs text-muted-foreground">
        Bar above the middle line = positive, below = negative.
      </p>
      <ol className="grid grid-cols-8 gap-1">
        {vector.map((value, dim) => (
          <li key={dim} className="flex flex-col items-center rounded-md border bg-background p-1">
            <span className="text-[10px] text-muted-foreground">#{dim}</span>
            <span aria-hidden="true" className="relative h-10 w-3">
              <span className="absolute inset-x-0 top-1/2 border-t" />
              <span
                className="absolute inset-x-0 bg-primary"
                style={{
                  height: `${Math.abs(value) * 50}%`,
                  bottom: value >= 0 ? '50%' : undefined,
                  top: value < 0 ? '50%' : undefined,
                }}
              />
            </span>
            <span className="tabular text-[10px]">{value.toFixed(2)}</span>
          </li>
        ))}
      </ol>
    </Playground>
  )
}
