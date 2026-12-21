import { useState } from 'react'

import { Figure, Readout, Value } from '@/components/lesson'
import { Button } from '@/components/ui/button'
import { Plot } from '@/components/viz'
import { ClusterPoint, clusterLegend } from '@/lib/ml/cluster-marks'
import { distance, type Linkage, type Vec2 } from '@/lib/ml/clustering'

const GROUP_A: Vec2[] = [
  { x: 1.2, y: 3.4 },
  { x: 2.0, y: 4.6 },
  { x: 2.6, y: 2.8 },
  { x: 1.6, y: 1.8 },
]
const GROUP_B: Vec2[] = [
  { x: 5.0, y: 3.2 },
  { x: 6.4, y: 4.4 },
  { x: 7.4, y: 2.6 },
]

const PAIRS = GROUP_A.flatMap((a) => GROUP_B.map((b) => ({ a, b, d: distance(a, b) })))
const SHORTEST = PAIRS.reduce((best, pair) => (pair.d < best.d ? pair : best))
const LONGEST = PAIRS.reduce((best, pair) => (pair.d > best.d ? pair : best))
const AVERAGE = PAIRS.reduce((sum, pair) => sum + pair.d, 0) / PAIRS.length

const OPTIONS: { id: Linkage; label: string; value: number; text: string }[] = [
  {
    id: 'single',
    label: 'Single',
    value: SHORTEST.d,
    text: 'the two closest stalls, one from each group',
  },
  {
    id: 'complete',
    label: 'Complete',
    value: LONGEST.d,
    text: 'the two farthest stalls, one from each group',
  },
  {
    id: 'average',
    label: 'Average',
    value: AVERAGE,
    text: `the average of all ${PAIRS.length} cross-group pairs`,
  },
]

/** Three ways to measure the distance between two groups. */
export default function LinkageDiagram() {
  const [linkage, setLinkage] = useState<Linkage>('single')
  const option = OPTIONS.find((o) => o.id === linkage) ?? OPTIONS[0]

  const highlighted =
    linkage === 'single' ? [SHORTEST] : linkage === 'complete' ? [LONGEST] : PAIRS

  return (
    <Figure
      title="How far apart are two groups?"
      legend={[
        clusterLegend(0, 'Group A'),
        clusterLegend(1, 'Group B'),
        { label: 'Distance used', color: 'var(--viz-highlight)', shape: 'line' },
      ]}
      caption="Two groups of stalls. Each linkage measures the gap between them differently."
    >
      <div className="grid gap-3">
        <div className="flex flex-wrap gap-2">
          {OPTIONS.map((o) => (
            <Button
              key={o.id}
              size="sm"
              variant={linkage === o.id ? 'default' : 'secondary'}
              aria-pressed={linkage === o.id}
              onClick={() => setLinkage(o.id)}
            >
              {o.label} linkage
            </Button>
          ))}
        </div>
        <div className="mx-auto w-full max-w-md">
          <Plot
            label={`${option.label} linkage: distance ${option.value.toFixed(2)}`}
            xLabel="East"
            yLabel="North"
            xDomain={[0, 8.5]}
            yDomain={[0, 6]}
            aspectRatio={4 / 3}
            minHeight={200}
            maxHeight={340}
          >
            {({ x, y }) => (
              <>
                {highlighted.map((pair, i) => (
                  <line
                    key={i}
                    x1={x(pair.a.x)}
                    y1={y(pair.a.y)}
                    x2={x(pair.b.x)}
                    y2={y(pair.b.y)}
                    stroke="var(--viz-highlight)"
                    strokeWidth={linkage === 'average' ? 1.2 : 3}
                    strokeOpacity={linkage === 'average' ? 0.6 : 1}
                  />
                ))}
                {GROUP_A.map((p, i) => (
                  <ClusterPoint key={`a${i}`} x={p.x} y={p.y} cluster={0} radius={5.5} />
                ))}
                {GROUP_B.map((p, i) => (
                  <ClusterPoint key={`b${i}`} x={p.x} y={p.y} cluster={1} radius={5.5} />
                ))}
              </>
            )}
          </Plot>
        </div>
        <Readout>
          <p>
            <strong>{option.label} linkage</strong> uses {option.text}:{' '}
            <Value>{option.value.toFixed(2)}</Value>. Compare: single{' '}
            <Value>{SHORTEST.d.toFixed(2)}</Value>, average{' '}
            <Value>{AVERAGE.toFixed(2)}</Value>, complete{' '}
            <Value>{LONGEST.d.toFixed(2)}</Value>.
          </p>
        </Readout>
      </div>
    </Figure>
  )
}
