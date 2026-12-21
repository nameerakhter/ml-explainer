import * as d3 from 'd3'
import { useState } from 'react'

import { Playground, Readout, TryThis, Value } from '@/components/lesson'
import { Button } from '@/components/ui/button'
import { DataPoint, DraggablePoint, ParamSlider, Plot, usePlot } from '@/components/viz'
import { PEOPLE } from '@/lib/ml/datasets/unsupervised'
import { pca, project, totalVariance, varianceAlong } from '@/lib/ml/pca'

const DATA = PEOPLE.map((p) => [p.height, p.armSpan])
const PCA = pca(DATA)
const TOTAL = totalVariance(DATA)
const [MX, MY] = PCA.mean
const PC1_DEG = normalizeDeg((Math.atan2(PCA.components[0][1], PCA.components[0][0]) * 180) / Math.PI)
const HANDLE_REACH = 24

function normalizeDeg(deg: number) {
  return ((deg % 180) + 180) % 180
}

function direction(deg: number): [number, number] {
  const t = (deg * Math.PI) / 180
  return [Math.cos(t), Math.sin(t)]
}

const STRIP_W = 400
const STRIP_H = 56

export default function ProjectionExplorer() {
  const [angle, setAngle] = useState(10)
  const [goals, setGoals] = useState({ best: false, worst: false })

  const u = direction(angle)
  const kept = varianceAlong(DATA, u)
  const share = kept / TOTAL
  const scores = project(DATA, PCA.mean, [u]).map((row) => row[0])

  const changeAngle = (deg: number) => {
    const next = normalizeDeg(deg)
    const nextShare = varianceAlong(DATA, direction(next)) / TOTAL
    setAngle(next)
    setGoals((prev) => ({
      best: prev.best || nextShare >= 0.965,
      worst: prev.worst || nextShare <= 0.05,
    }))
  }

  const stripScale = d3.scaleLinear().domain([-30, 30]).range([20, STRIP_W - 20])

  return (
    <Playground
      title="Find the best line"
      description="60 adults: height and arm span in cm. Turn the line and project every person onto it."
      onReset={() => changeAngle(10)}
      legend={[
        { label: 'Person (height, arm span)', color: 'var(--viz-class-a)', shape: 'circle' },
        { label: 'Shadow on the line', color: 'var(--viz-highlight)', shape: 'circle' },
        { label: 'Information thrown away', color: 'var(--viz-error)', shape: 'dashed' },
        { label: 'Projection line (drag the handle)', color: 'var(--foreground)', shape: 'line' },
      ]}
      readout={
        <Readout>
          <p>
            At <Value>{angle.toFixed(0)}°</Value>, the shadows spread out with a
            variance of <Value>{kept.toFixed(1)}</Value> cm². The total spread of
            the data is <Value>{TOTAL.toFixed(1)}</Value> cm², so this line keeps{' '}
            <Value>{(share * 100).toFixed(1)}%</Value> of it. The other{' '}
            <Value>{((1 - share) * 100).toFixed(1)}%</Value> is in the dashed lines
            you throw away.{' '}
            {share >= 0.965
              ? `You are on (or within a few degrees of) the best line, at ${PC1_DEG.toFixed(1)}°: the first principal component.`
              : share <= 0.05
                ? 'This is close to the worst line: the shadows pile up near the middle.'
                : null}
          </p>
        </Readout>
      }
      controls={
        <>
          <ParamSlider
            label="Line angle"
            value={Math.round(angle)}
            onChange={changeAngle}
            min={0}
            max={179}
            step={1}
            format={(v) => `${v}°`}
            valueText={(v) =>
              `${v} degrees, keeps ${((varianceAlong(DATA, direction(v)) / TOTAL) * 100).toFixed(1)} percent of the spread`
            }
            description="0° is flat (height only). 90° is straight up (arm span only)."
          />
          <div className="flex items-end">
            <Button variant="outline" size="sm" onClick={() => changeAngle(PC1_DEG)}>
              Snap to the best line
            </Button>
          </div>
        </>
      }
      footer={
        <>
          <TryThis done={goals.best}>
            Turn the line until it keeps at least 96.5% of the spread.
          </TryThis>
          <TryThis done={goals.worst}>
            Now find the worst line: keep 5% or less. How does it sit relative to the best one?
          </TryThis>
        </>
      }
    >
      <div className="grid gap-4">
        <div className="mx-auto w-full max-w-md">
          <Plot
            label={`Height against arm span with a projection line at ${angle.toFixed(0)} degrees, keeping ${(share * 100).toFixed(1)} percent of the variance`}
            xLabel="Height (cm)"
            yLabel="Arm span (cm)"
            xDomain={[140, 200]}
            yDomain={[140, 200]}
            aspectRatio={1}
            minHeight={240}
            maxHeight={480}
            margin={{ bottom: 56 }}
          >
            <ProjectionCanvas u={u} scores={scores} onAngle={changeAngle} angle={angle} share={share} />
          </Plot>
        </div>

        <figure className="mx-auto w-full max-w-md">
          <figcaption className="mb-1 text-xs text-muted-foreground">
            The new single feature: each person&apos;s position along the line
            (cm from the average person)
          </figcaption>
          <svg viewBox={`0 0 ${STRIP_W} ${STRIP_H}`} className="h-auto w-full" role="img" aria-label="Projected values on a number line">
            <line x1={20} x2={STRIP_W - 20} y1={22} y2={22} stroke="var(--viz-axis)" />
            {[-30, -20, -10, 0, 10, 20, 30].map((tick) => (
              <g key={tick}>
                <line x1={stripScale(tick)} x2={stripScale(tick)} y1={18} y2={26} stroke="var(--viz-axis)" />
                <text x={stripScale(tick)} y={44} textAnchor="middle" className="tabular fill-muted-foreground text-[10px]">
                  {tick}
                </text>
              </g>
            ))}
            {scores.map((s, i) => (
              <circle key={i} cx={stripScale(Math.max(-30, Math.min(30, s)))} cy={22} r={3.2} fill="var(--viz-highlight)" opacity={0.7} />
            ))}
          </svg>
        </figure>

        <VarianceBar kept={kept} total={TOTAL} />
      </div>
    </Playground>
  )
}

type ProjectionCanvasProps = {
  u: [number, number]
  scores: number[]
  angle: number
  share: number
  onAngle: (deg: number) => void
}

/** Points, shadows, projection line and angle handle. Lives inside `<Plot>`. */
function ProjectionCanvas({ u, scores, angle, share, onAngle }: ProjectionCanvasProps) {
  const { x, y, clipPath } = usePlot()
  const reach = 40
  const handle = { x: MX + u[0] * HANDLE_REACH, y: MY + u[1] * HANDLE_REACH }

  return (
    <>
      <g clipPath={clipPath} pointerEvents="none">
        {DATA.map(([px, py], i) => (
          <line
            key={`d${i}`}
            x1={x(px)}
            y1={y(py)}
            x2={x(MX + scores[i] * u[0])}
            y2={y(MY + scores[i] * u[1])}
            stroke="var(--viz-error)"
            strokeWidth={1.2}
            strokeDasharray="3 2"
            opacity={0.8}
          />
        ))}
        <line
          x1={x(MX - u[0] * reach)}
          y1={y(MY - u[1] * reach)}
          x2={x(MX + u[0] * reach)}
          y2={y(MY + u[1] * reach)}
          stroke="var(--foreground)"
          strokeWidth={2}
        />
      </g>
      <g pointerEvents="none">
        {DATA.map(([px, py], i) => (
          <DataPoint key={`p${i}`} x={px} y={py} color="var(--viz-class-a)" radius={4} />
        ))}
        {scores.map((s, i) => (
          <DataPoint
            key={`q${i}`}
            x={MX + s * u[0]}
            y={MY + s * u[1]}
            color="var(--viz-highlight)"
            radius={2.6}
          />
        ))}
      </g>
      <DraggablePoint
        label="Line angle"
        x={handle.x}
        y={handle.y}
        step={1}
        radius={10}
        color="var(--foreground)"
        constrain={(pt) => {
          const deg = normalizeDeg((Math.atan2(pt.y - MY, pt.x - MX) * 180) / Math.PI)
          const dir = direction(deg)
          return { x: MX + dir[0] * HANDLE_REACH, y: MY + dir[1] * HANDLE_REACH }
        }}
        onChange={(pt) => onAngle((Math.atan2(pt.y - MY, pt.x - MX) * 180) / Math.PI)}
        valueText={() =>
          `${angle.toFixed(0)} degrees, keeps ${(share * 100).toFixed(1)} percent`
        }
      />
    </>
  )
}

function VarianceBar({ kept, total }: { kept: number; total: number }) {
  const share = Math.max(0, Math.min(1, kept / total))
  return (
    <div className="mx-auto w-full max-w-md space-y-1">
      <div className="flex justify-between text-muted-foreground text-xs">
        <span>Spread kept</span>
        <span>Spread thrown away</span>
      </div>
      <div
        className="bg-viz-error/25 flex h-4 overflow-hidden rounded-full"
        role="img"
        aria-label={`${(share * 100).toFixed(1)} percent of variance kept`}
      >
        <div
          className="bg-viz-highlight h-full transition-[width] duration-150 motion-reduce:transition-none"
          style={{ width: `${share * 100}%` }}
        />
      </div>
    </div>
  )
}
