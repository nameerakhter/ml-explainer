import * as d3 from 'd3'
import { useMemo, useState } from 'react'

import { Playground, Readout, TryThis, Value } from '@/components/lesson'
import { ParamSlider, Plot } from '@/components/viz'
import { CV_DAYS, CV_DEGREE_MAX, scoreEveryDegree } from '@/lib/ml/cross-validation'

const Y_MAX = 100
const DEFAULT_K = 5

export default function ChooseDegreeExplorer() {
  const [k, setK] = useState(DEFAULT_K)
  const [visited, setVisited] = useState<Set<number>>(() => new Set([DEFAULT_K]))
  const rows = useMemo(() => scoreEveryDegree(CV_DAYS, k, 1), [k])
  const pickedCv = rows.reduce((a, b) => (b.cvScore < a.cvScore ? b : a))
  const bestTrue = rows.reduce((a, b) => (b.futureMiss < a.futureMiss ? b : a))

  function change(value: number) {
    setK(value)
    setVisited((prev) => new Set(prev).add(value))
  }

  return (
    <Playground
      title="Let cross-validation pick the degree"
      description="For each degree from 0 to 8, run k-fold cross-validation on the same 20 days. The lowest score wins."
      onReset={() => {
        setK(DEFAULT_K)
        setVisited(new Set([DEFAULT_K]))
      }}
      legend={[
        { label: 'Cross-validation score (all you have in practice)', color: 'var(--viz-model)', shape: 'line' },
        { label: 'Real miss on 200 future days (you would not have these)', color: 'var(--viz-highlight)', shape: 'dashed' },
        { label: 'Degree picked by cross-validation', color: 'var(--viz-error)', shape: 'ring' },
      ]}
      readout={
        <Readout>
          <p>
            With <Value>{k}</Value> folds, cross-validation picks degree <Value>{pickedCv.degree}</Value> (score{' '}
            <Value>{pickedCv.cvScore.toFixed(0)} cups</Value>). On 200 future days, the best degree really is{' '}
            <Value>{bestTrue.degree}</Value> (<Value>{bestTrue.futureMiss.toFixed(0)} cups</Value>). The pick{' '}
            {pickedCv.futureMiss <= bestTrue.futureMiss + 2
              ? 'is as good as the best.'
              : `misses future days by ${pickedCv.futureMiss.toFixed(0)} cups, ${(pickedCv.futureMiss - bestTrue.futureMiss).toFixed(0)} more than the best.`}
            {k === 2
              ? ' With 2 folds, each round trains on only 10 days. High degrees fall apart, so their scores blow up.'
              : ''}
          </p>
        </Readout>
      }
      controls={
        <ParamSlider
          className="sm:col-span-2"
          label="Number of folds (k)"
          description="Small k trains each round on fewer days. Large k costs more rounds."
          min={2}
          max={20}
          step={1}
          value={k}
          onChange={change}
          valueText={(v) => `${v} folds`}
        />
      }
      footer={
        <>
          <TryThis done={visited.has(2)}>Set k = 2. What happens to the scores of the high degrees?</TryThis>
          <TryThis done={[5, 10].some((v) => visited.has(v)) && visited.size >= 3}>
            Compare k = 5 and k = 10. Do they pick similar degrees?
          </TryThis>
        </>
      }
    >
        <Plot
          label="Cross-validation score and real future error for every degree"
          xDomain={[0, CV_DEGREE_MAX]}
          yDomain={[0, Y_MAX]}
          xLabel="Degree"
          yLabel="Typical miss (cups)"
          xTicks={8}
        >
          {({ x, y }) => {
            const line = (key: 'cvScore' | 'futureMiss') =>
              d3
                .line<(typeof rows)[number]>()
                .x((d) => x(d.degree))
                .y((d) => y(Math.min(Y_MAX, d[key])))(rows) ?? ''
            return (
              <>
                <path d={line('futureMiss')} fill="none" stroke="var(--viz-highlight)" strokeWidth={2.5} strokeDasharray="6 5" />
                <path d={line('cvScore')} fill="none" stroke="var(--viz-model)" strokeWidth={2.5} />
                {rows.map((r) =>
                  r.cvScore > Y_MAX ? (
                    <g key={r.degree}>
                      <path
                        d={`M${x(r.degree) - 5} ${y(Y_MAX) + 4} L${x(r.degree)} ${y(Y_MAX) - 4} L${x(r.degree) + 5} ${y(Y_MAX) + 4} Z`}
                        fill="var(--viz-model)"
                      />
                      <text x={x(r.degree)} y={y(Y_MAX) + 18} textAnchor="middle" className="tabular fill-foreground text-[10px] font-semibold">
                        {r.cvScore.toFixed(0)}
                      </text>
                    </g>
                  ) : null,
                )}
                <circle cx={x(pickedCv.degree)} cy={y(Math.min(Y_MAX, pickedCv.cvScore))} r={9} fill="none" stroke="var(--viz-error)" strokeWidth={2.5} />
                <circle cx={x(pickedCv.degree)} cy={y(Math.min(Y_MAX, pickedCv.cvScore))} r={4.5} fill="var(--viz-model)" />
              </>
            )
          }}
        </Plot>
    </Playground>
  )
}
