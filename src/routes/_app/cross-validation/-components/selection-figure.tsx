import { useMemo } from 'react'

import { Figure } from '@/components/lesson'
import { Plot } from '@/components/viz'
import { SELECTION_MAX_DEGREE, SELECTION_NOTEBOOKS, simulateSelection } from '@/lib/ml/cross-validation'
import { meanOf, stdOf } from '@/lib/ml/evaluation'

export default function SelectionFigure() {
  const sim = useMemo(() => simulateSelection(), [])
  const degrees = Array.from({ length: SELECTION_MAX_DEGREE + 1 }, (_, d) => d)
  const counts = degrees.map((d) => ({
    degree: d,
    holdout: sim.picks.holdout.filter((p) => p === d).length,
    cv: sim.picks.cv.filter((p) => p === d).length,
  }))
  const holdoutMode = counts.reduce((a, b) => (b.holdout > a.holdout ? b : a))
  const cvMode = counts.reduce((a, b) => (b.cv > a.cv ? b : a))
  const top = Math.ceil(Math.max(...counts.flatMap((c) => [c.holdout, c.cv])) / 20) * 20

  return (
    <Figure
      title={`Which degree gets picked, over ${SELECTION_NOTEBOOKS} fresh notebooks of 20 days?`}
      legend={[
        { label: 'One 15/5 split', color: 'var(--viz-highlight)', shape: 'square' },
        { label: '5-fold cross-validation', color: 'var(--viz-model)', shape: 'square' },
      ]}
      caption={
        <>
          Same notebooks, same candidate degrees. One split picks degree {holdoutMode.degree} most often, in only{' '}
          {Math.round((100 * holdoutMode.holdout) / SELECTION_NOTEBOOKS)}% of notebooks. Cross-validation picks
          degree {cvMode.degree} in {Math.round((100 * cvMode.cv) / SELECTION_NOTEBOOKS)}%. On 200 future days, the
          models chosen by one split miss by {meanOf(sim.futureMiss.holdout).toFixed(1)} cups on average (spread{' '}
          {stdOf(sim.futureMiss.holdout).toFixed(1)}). The models chosen by cross-validation miss by{' '}
          {meanOf(sim.futureMiss.cv).toFixed(1)} (spread {stdOf(sim.futureMiss.cv).toFixed(1)}).
        </>
      }
    >
      <Plot
        label="Number of notebooks in which each degree was picked, for one split and for cross-validation"
        xDomain={[0, SELECTION_MAX_DEGREE + 1]}
        yDomain={[0, top]}
        xLabel="Degree picked"
        yLabel="Notebooks"
        xTickFormat={() => ''}
        xTicks={1}
        aspectRatio={2.2}
        minHeight={210}
      >
        {({ x, y, margin, innerWidth }) => {
          const band = innerWidth / (SELECTION_MAX_DEGREE + 1)
          return (
            <>
              {counts.map((c) => {
                const left = x(c.degree) + band * 0.12
                const w = band * 0.38
                return (
                  <g key={c.degree}>
                    <rect x={left} width={w} y={y(c.holdout)} height={Math.max(0, y(0) - y(c.holdout))} fill="var(--viz-highlight)" rx={2} />
                    <rect x={left + w + 1} width={w} y={y(c.cv)} height={Math.max(0, y(0) - y(c.cv))} fill="var(--viz-model)" rx={2} />
                    <text x={left + w} y={y(0) + 16} textAnchor="middle" className="tabular fill-muted-foreground text-[11px]">
                      {c.degree}
                    </text>
                  </g>
                )
              })}
              <line x1={margin.left} x2={margin.left + innerWidth} y1={y(0)} y2={y(0)} stroke="var(--viz-axis)" />
            </>
          )
        }}
      </Plot>
    </Figure>
  )
}
