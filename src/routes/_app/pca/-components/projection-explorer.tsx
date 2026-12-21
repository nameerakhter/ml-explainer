import * as d3 from 'd3'
import { useRef, useState } from 'react'

import { InteractivePanel } from '@/components/ml-explainer'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { PEOPLE } from '@/lib/ml/datasets/unsupervised'
import { pca, project, totalVariance, varianceAlong } from '@/lib/ml/pca'
import {
  makeScales,
  PlotFrame,
  swatches,
} from '@/routes/_app/k-means/-components/cluster-plot'
import {
  Legend,
  Num,
  Readout,
  TryThis,
} from '@/routes/_app/k-means/-components/lesson-kit'

const DATA = PEOPLE.map((p) => [p.height, p.armSpan])
const PCA = pca(DATA)
const TOTAL = totalVariance(DATA)
const [MX, MY] = PCA.mean
const PC1_DEG = normalizeDeg((Math.atan2(PCA.components[0][1], PCA.components[0][0]) * 180) / Math.PI)
const SCALES = makeScales([140, 200], [140, 200])
const { x: xScale, y: yScale } = SCALES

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
  const dragging = useRef(false)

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

  const angleFromPointer = (event: React.PointerEvent<SVGGElement>) => {
    const svg = event.currentTarget.ownerSVGElement
    const matrix = svg?.getScreenCTM()
    if (!matrix) return
    const local = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse())
    const dx = xScale.invert(local.x) - MX
    const dy = yScale.invert(local.y) - MY
    if (Math.hypot(dx, dy) < 1) return
    changeAngle((Math.atan2(dy, dx) * 180) / Math.PI)
  }

  const reach = 40
  const lineStart = [MX - u[0] * reach, MY - u[1] * reach]
  const lineEnd = [MX + u[0] * reach, MY + u[1] * reach]
  const handle = [MX + u[0] * 24, MY + u[1] * 24]

  const stripScale = d3.scaleLinear().domain([-30, 30]).range([20, STRIP_W - 20])

  return (
    <InteractivePanel
      title="Find the best line"
      description="60 adults: height and arm span in cm. Turn the line and project every person onto it."
    >
      <div className="grid gap-4">
        <Legend
          items={[
            { label: 'Person (height, arm span)', swatch: swatches.cluster(0) },
            { label: 'Shadow on the line', swatch: <circle r={3.5} fill="var(--ml-support-vector)" /> },
            { label: 'Information thrown away', swatch: swatches.line('var(--ml-loss)', true) },
            { label: 'Projection line (drag the handle)', swatch: swatches.line('var(--foreground)') },
          ]}
        />

        <div className="mx-auto w-full max-w-md">
          <PlotFrame
            label={`Height against arm span with a projection line at ${angle.toFixed(0)} degrees, keeping ${(share * 100).toFixed(1)} percent of the variance`}
            xLabel="Height (cm)"
            yLabel="Arm span (cm)"
            scales={SCALES}
            ticks={6}
          >
            <defs>
              <clipPath id="pca-plot-clip">
                <rect
                  x={xScale(140)}
                  y={yScale(200)}
                  width={xScale(200) - xScale(140)}
                  height={yScale(140) - yScale(200)}
                />
              </clipPath>
            </defs>
            <g clipPath="url(#pca-plot-clip)">
              {DATA.map(([px, py], i) => {
                const s = scores[i]
                const qx = MX + s * u[0]
                const qy = MY + s * u[1]
                return (
                  <line
                    key={`d${i}`}
                    x1={xScale(px)}
                    y1={yScale(py)}
                    x2={xScale(qx)}
                    y2={yScale(qy)}
                    stroke="var(--ml-loss)"
                    strokeWidth={1.2}
                    strokeDasharray="3 2"
                    opacity={0.8}
                  />
                )
              })}
              <line
                x1={xScale(lineStart[0])}
                y1={yScale(lineStart[1])}
                x2={xScale(lineEnd[0])}
                y2={yScale(lineEnd[1])}
                stroke="var(--foreground)"
                strokeWidth={2}
              />
            </g>
            {DATA.map(([px, py], i) => (
              <circle key={`p${i}`} cx={xScale(px)} cy={yScale(py)} r={4} fill="var(--ml-class-0)" stroke="var(--card)" strokeWidth={0.75} />
            ))}
            {scores.map((s, i) => (
              <circle
                key={`q${i}`}
                cx={xScale(MX + s * u[0])}
                cy={yScale(MY + s * u[1])}
                r={2.6}
                fill="var(--ml-support-vector)"
              />
            ))}
            <g
              role="slider"
              tabIndex={0}
              aria-label="Line angle"
              aria-valuemin={0}
              aria-valuemax={180}
              aria-valuenow={Math.round(angle)}
              aria-valuetext={`${angle.toFixed(0)} degrees, keeps ${(share * 100).toFixed(1)} percent`}
              className="cursor-grab touch-none outline-none focus-visible:[&>circle]:stroke-[4px]"
              onPointerDown={(event) => {
                dragging.current = true
                event.currentTarget.setPointerCapture(event.pointerId)
              }}
              onPointerMove={(event) => {
                if (dragging.current) angleFromPointer(event)
              }}
              onPointerUp={() => {
                dragging.current = false
              }}
              onPointerCancel={() => {
                dragging.current = false
              }}
              onKeyDown={(event) => {
                if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
                  event.preventDefault()
                  changeAngle(angle - 1)
                }
                if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
                  event.preventDefault()
                  changeAngle(angle + 1)
                }
              }}
            >
              <circle
                cx={xScale(handle[0])}
                cy={yScale(handle[1])}
                r={11}
                fill="var(--card)"
                stroke="var(--foreground)"
                strokeWidth={2.5}
              />
              <circle cx={xScale(handle[0])} cy={yScale(handle[1])} r={22} fill="transparent" />
            </g>
          </PlotFrame>
        </div>

        <figure className="mx-auto w-full max-w-md">
          <figcaption className="text-muted-foreground mb-1 text-xs">
            The new single feature: each person&apos;s position along the line
            (cm from the average person)
          </figcaption>
          <svg viewBox={`0 0 ${STRIP_W} ${STRIP_H}`} className="h-auto w-full" role="img" aria-label="Projected values on a number line">
            <line x1={20} x2={STRIP_W - 20} y1={22} y2={22} stroke="var(--ml-axis)" />
            {[-30, -20, -10, 0, 10, 20, 30].map((tick) => (
              <g key={tick}>
                <line x1={stripScale(tick)} x2={stripScale(tick)} y1={18} y2={26} stroke="var(--ml-axis)" />
                <text x={stripScale(tick)} y={44} textAnchor="middle" className="fill-muted-foreground font-mono text-[10px]">
                  {tick}
                </text>
              </g>
            ))}
            {scores.map((s, i) => (
              <circle key={i} cx={stripScale(Math.max(-30, Math.min(30, s)))} cy={22} r={3.2} fill="var(--ml-support-vector)" opacity={0.7} />
            ))}
          </svg>
        </figure>

        <VarianceBar kept={kept} total={TOTAL} />

        <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
          <div className="space-y-2">
            <Label htmlFor="pca-angle">
              Line angle: <Num>{angle.toFixed(0)}°</Num>
            </Label>
            <Slider
              id="pca-angle"
              min={0}
              max={179}
              step={1}
              value={[Math.round(angle)]}
              onValueChange={([value]) => changeAngle(value)}
              aria-valuetext={`${angle.toFixed(0)} degrees`}
            />
          </div>
          <Button variant="outline" size="sm" onClick={() => changeAngle(PC1_DEG)}>
            Snap to the best line
          </Button>
        </div>

        <Readout>
          <p>
            At <Num>{angle.toFixed(0)}°</Num>, the shadows spread out with a
            variance of <Num>{kept.toFixed(1)}</Num> cm². The total spread of
            the data is <Num>{TOTAL.toFixed(1)}</Num> cm², so this line keeps{' '}
            <Num>{(share * 100).toFixed(1)}%</Num> of it. The other{' '}
            <Num>{((1 - share) * 100).toFixed(1)}%</Num> is in the dashed lines
            you throw away.{' '}
            {share >= 0.965
              ? `You are on (or within a few degrees of) the best line, at ${PC1_DEG.toFixed(1)}°: the first principal component.`
              : share <= 0.05
                ? 'This is close to the worst line: the shadows pile up near the middle.'
                : null}
          </p>
        </Readout>

        <TryThis
          goals={[
            {
              id: 'best',
              done: goals.best,
              text: 'Turn the line until it keeps at least 96.5% of the spread.',
            },
            {
              id: 'worst',
              done: goals.worst,
              text: 'Now find the worst line: keep 5% or less. How does it sit relative to the best one?',
            },
          ]}
        />
      </div>
    </InteractivePanel>
  )
}

function VarianceBar({ kept, total }: { kept: number; total: number }) {
  const share = Math.max(0, Math.min(1, kept / total))
  return (
    <div className="mx-auto w-full max-w-md space-y-1">
      <div className="text-muted-foreground flex justify-between text-xs">
        <span>Spread kept</span>
        <span>Spread thrown away</span>
      </div>
      <div
        className="bg-ml-loss/25 flex h-4 overflow-hidden rounded-full"
        role="img"
        aria-label={`${(share * 100).toFixed(1)} percent of variance kept`}
      >
        <div
          className="bg-ml-support-vector h-full transition-[width] duration-150 motion-reduce:transition-none"
          style={{ width: `${share * 100}%` }}
        />
      </div>
    </div>
  )
}
