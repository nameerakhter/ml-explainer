import { useRef, useState } from 'react'

import { Playground, Readout, TryThis, Value } from '@/components/lesson'
import { Button } from '@/components/ui/button'
import { ParamSlider } from '@/components/viz'
import { PEOPLE } from '@/lib/ml/datasets/unsupervised'
import { dot, pca, project, standardize } from '@/lib/ml/pca'

const FEATURES = ['Height', 'Arm span', 'Shoe size'] as const
const RAW = PEOPLE.map((p) => [p.height, p.armSpan, p.shoe])
const STD = standardize(RAW)
const PCA_STD = pca(STD)
const PCA_RAW = pca(RAW)
const SCORES = project(STD, PCA_STD.mean, PCA_STD.components)

const PC_COLORS = ['var(--viz-highlight)', 'var(--viz-class-c)', 'var(--viz-class-b)']

const SIZE = 400
const CENTER = SIZE / 2
const UNIT = 52

type Vec3 = [number, number, number]

/** Rotation: yaw around the vertical axis, then pitch around the screen x-axis. */
function rotationMatrix(yawDeg: number, pitchDeg: number): Vec3[] {
  const a = (yawDeg * Math.PI) / 180
  const b = (pitchDeg * Math.PI) / 180
  const ca = Math.cos(a)
  const sa = Math.sin(a)
  const cb = Math.cos(b)
  const sb = Math.sin(b)
  // Data axes: x = height, y = arm span, z = shoe size (drawn as "up").
  // First map data (x, y, z) to view space with z up, then rotate.
  return [
    [ca, sa, 0],
    [-sa * sb, ca * sb, cb],
    [-sa * cb, ca * cb, -sb],
  ]
}

function apply(m: Vec3[], v: number[]): Vec3 {
  return [dot(m[0], v), dot(m[1], v), dot(m[2], v)]
}

export default function Pca3DExplorer() {
  const [yaw, setYaw] = useState(-35)
  const [pitch, setPitch] = useState(20)
  const [flatten, setFlatten] = useState(false)
  const [keep, setKeep] = useState(3)
  const [goals, setGoals] = useState({ endOn: false, keep: false })
  const drag = useRef<{ x: number; y: number; yaw: number; pitch: number } | null>(null)

  const m = rotationMatrix(yaw, pitch)
  // The view direction, in data coordinates, is the third row of m.
  const viewAlongPc1 = Math.abs(dot(m[2], PCA_STD.components[0]))

  const setView = (nextYaw: number, nextPitch: number) => {
    const clampedPitch = Math.max(-89, Math.min(89, nextPitch))
    const wrappedYaw = ((((nextYaw + 180) % 360) + 360) % 360) - 180
    setYaw(wrappedYaw)
    setPitch(clampedPitch)
    const along = Math.abs(dot(rotationMatrix(wrappedYaw, clampedPitch)[2], PCA_STD.components[0]))
    if (along > 0.97) setGoals((prev) => (prev.endOn ? prev : { ...prev, endOn: true }))
  }

  const changeKeep = (value: number) => {
    setKeep(value)
    if (value === 2) setGoals((prev) => (prev.keep ? prev : { ...prev, keep: true }))
  }

  // Points, possibly flattened onto the first `keep` components.
  const shown = STD.map((row, i) =>
    flatten
      ? PCA_STD.components
        .slice(0, keep)
        .reduce(
          (acc, u, k) => acc.map((value, j) => value + SCORES[i][k] * u[j]),
          [0, 0, 0],
        )
      : row,
  )
  const projected = shown
    .map((p, i) => ({ i, v: apply(m, p) }))
    .sort((a, b) => b.v[2] - a.v[2])

  const toScreen = (v: Vec3) => [CENTER + v[0] * UNIT, CENTER - v[1] * UNIT] as const

  const axes = FEATURES.map((name, k) => {
    const end = [0, 0, 0]
    end[k] = 2.6
    const [x, y] = toScreen(apply(m, end))
    return { name, x, y }
  })

  const kept = PCA_STD.explainedRatio.slice(0, keep).reduce((a, b) => a + b, 0)

  return (
    <Playground
      title="Three features, one cloud"
      description="Height, arm span and shoe size, each standardized. Drag the cloud to turn it."
      onReset={() => {
        setView(-35, 20)
        setFlatten(false)
        setKeep(3)
      }}
      legend={[
        { label: 'Person', color: 'var(--viz-class-a)', shape: 'circle' },
        { label: 'PC1 (most spread)', color: PC_COLORS[0], shape: 'line' },
        { label: 'PC2', color: PC_COLORS[1], shape: 'line' },
        { label: 'PC3 (least spread)', color: PC_COLORS[2], shape: 'line' },
        { label: 'Original feature axis', color: 'var(--viz-axis)', shape: 'dashed' },
      ]}
      readout={
        <Readout>
          <p>
            Keeping <Value>{keep}</Value> {keep === 1 ? 'component' : 'components'}{' '}
            keeps <Value>{(kept * 100).toFixed(1)}%</Value> of the spread.{' '}
            {flatten
              ? keep === 1
                ? 'Every person is now squashed onto the PC1 line: one number per person.'
                : keep === 2
                  ? 'Every person is now squashed onto the flat sheet spanned by PC1 and PC2: two numbers per person.'
                  : 'With all 3 components nothing is squashed: the points are back where they were.'
              : 'Press "Flatten" to squash the points onto the components you keep.'}{' '}
            {viewAlongPc1 > 0.97
              ? 'You are looking straight down PC1, so the long direction of the cloud points at you and the cloud looks small.'
              : null}
          </p>
        </Readout>
      }
      controls={
        <>
          <ParamSlider
            label="Turn left–right"
            value={Math.round(yaw)}
            onChange={(value) => setView(value, pitch)}
            min={-180}
            max={180}
            step={1}
            format={(v) => `${v}°`}
            description="Spin the cloud around the vertical axis."
          />
          <ParamSlider
            label="Tilt up–down"
            value={Math.round(pitch)}
            onChange={(value) => setView(yaw, value)}
            min={-89}
            max={89}
            step={1}
            format={(v) => `${v}°`}
            description="Tip the cloud toward or away from you."
          />
        </>
      }
      footer={
        <>
          <TryThis done={goals.endOn}>
            Turn the cloud until you look straight down PC1. The cloud should shrink to a small round patch.
          </TryThis>
          <TryThis done={goals.keep}>
            Choose the fewest components that keep at least 95% of the spread.
          </TryThis>
        </>
      }
    >
      <div className="grid gap-4">
        <div className="mx-auto w-full max-w-md">
          <svg
            viewBox={`0 0 ${SIZE} ${SIZE}`}
            className="h-auto bg-muted/30 w-full cursor-grab touch-none rounded-lg select-none active:cursor-grabbing"
            role="img"
            aria-label={`3D scatter of 60 people, turned ${yaw.toFixed(0)} degrees left-right and ${pitch.toFixed(0)} degrees up-down`}
            onPointerDown={(event) => {
              drag.current = { x: event.clientX, y: event.clientY, yaw, pitch }
              event.currentTarget.setPointerCapture(event.pointerId)
            }}
            onPointerMove={(event) => {
              const start = drag.current
              if (!start) return
              setView(start.yaw + (event.clientX - start.x) * 0.5, start.pitch + (event.clientY - start.y) * 0.5)
            }}
            onPointerUp={() => {
              drag.current = null
            }}
            onPointerCancel={() => {
              drag.current = null
            }}
          >
            {axes.map((axis) => (
              <g key={axis.name}>
                <line x1={CENTER} y1={CENTER} x2={axis.x} y2={axis.y} stroke="var(--viz-axis)" strokeDasharray="4 3" />
                <text x={axis.x} y={axis.y} dx={4} dy={-4} className="fill-muted-foreground text-[11px]">
                  {axis.name}
                </text>
              </g>
            ))}

            {projected.map(({ i, v }) => {
              const [x, y] = toScreen(v)
              const depth = Math.max(-1, Math.min(1, v[2] / 3))
              return (
                <circle
                  key={i}
                  cx={x}
                  cy={y}
                  r={4.2 - depth * 1.2}
                  fill="var(--viz-class-a)"
                  opacity={0.85 - depth * 0.3}
                  stroke="var(--card)"
                  strokeWidth={0.6}
                />
              )
            })}

            {PCA_STD.components.map((u, k) => {
              const length = 2 * Math.sqrt(PCA_STD.variances[k])
              const [x1, y1] = toScreen(apply(m, u.map((c) => -c * length)))
              const [x2, y2] = toScreen(apply(m, u.map((c) => c * length)))
              return (
                <g key={k} opacity={flatten && k >= keep ? 0.25 : 1}>
                  <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={PC_COLORS[k]} strokeWidth={3} strokeLinecap="round" />
                  <text x={x2} y={y2} dx={6} dy={4} className="text-[12px] font-semibold" fill={PC_COLORS[k]}>
                    PC{k + 1}
                  </text>
                </g>
              )
            })}
          </svg>
        </div>

        <ExplainedVarianceBars keep={keep} />

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-muted-foreground">Keep:</span>
          {[1, 2, 3].map((k) => (
            <Button
              key={k}
              size="sm"
              variant={keep === k ? 'default' : 'secondary'}
              aria-pressed={keep === k}
              onClick={() => changeKeep(k)}
            >
              {k} {k === 1 ? 'component' : 'components'}
            </Button>
          ))}
          <Button size="sm" variant="outline" aria-pressed={flatten} onClick={() => setFlatten((value) => !value)}>
            {flatten ? 'Show original points' : `Flatten onto ${keep === 3 ? 'all 3' : `PC1${keep === 2 ? '–PC2' : ''}`}`}
          </Button>
        </div>
      </div>
    </Playground>
  )
}

function ExplainedVarianceBars({ keep }: { keep: number }) {
  const rows = [
    { label: 'Standardized (used above)', ratios: PCA_STD.explainedRatio },
    { label: 'Raw units (cm, EU sizes)', ratios: PCA_RAW.explainedRatio },
  ]
  return (
    <figure className="mx-auto w-full max-w-md space-y-2">
      <figcaption className="text-muted-foreground text-xs">
        Explained variance: the share of the total spread along each component
      </figcaption>
      {rows.map((row, r) => (
        <div key={row.label} className="space-y-1">
          <p className="text-foreground text-xs font-medium">{row.label}</p>
          <div className="space-y-1">
            {row.ratios.map((ratio, k) => (
              <div key={k} className="flex items-center gap-2 text-xs">
                <span className="text-muted-foreground w-8 font-mono">PC{k + 1}</span>
                <div className="bg-muted h-3 flex-1 overflow-hidden rounded-full">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${ratio * 100}%`,
                      background: PC_COLORS[k],
                      opacity: r === 0 && k >= keep ? 0.3 : 1,
                    }}
                  />
                </div>
                <span className="w-12 text-right font-mono tabular-nums">{(ratio * 100).toFixed(1)}%</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </figure>
  )
}
