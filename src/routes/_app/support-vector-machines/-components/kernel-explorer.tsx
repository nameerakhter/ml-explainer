import * as d3 from 'd3'

import { HyperparameterNotes, InteractivePanel } from '@/components/ml-explainer'
import { MathFormula } from '@/components/ml-explainer/math'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { KERNEL_SVM_DATA } from '@/lib/ml/data'
import { rbfKernel } from '@/lib/ml/math'

const WIDTH = 520
const HEIGHT = 400
const MARGIN = { top: 20, right: 24, bottom: 44, left: 48 }

const xScale = d3
  .scaleLinear()
  .domain([0, 8])
  .range([MARGIN.left, WIDTH - MARGIN.right])

const yScale = d3
  .scaleLinear()
  .domain([0, 8])
  .range([HEIGHT - MARGIN.bottom, MARGIN.top])

function rbfDecision(
  x: number,
  y: number,
  gamma: number,
  center0: { x: number; y: number },
  center1: { x: number; y: number },
) {
  const k0 = rbfKernel(x, y, center0.x, center0.y, gamma)
  const k1 = rbfKernel(x, y, center1.x, center1.y, gamma)
  return k1 - k0
}

type KernelExplorerProps = {
  gamma: number
  onGammaChange: (value: number) => void
}

export default function KernelExplorer({
  gamma,
  onGammaChange,
}: KernelExplorerProps) {
  const center0 = { x: 2.5, y: 2.3 }
  const center1 = { x: 5.2, y: 5.2 }

  const resolution = 40
  const width = resolution + 1
  const height = resolution + 1
  const values = new Float64Array(width * height)

  for (let j = 0; j < height; j++) {
    for (let i = 0; i < width; i++) {
      const x = (i / resolution) * 8
      const y = (j / resolution) * 8
      values[j * width + i] = rbfDecision(x, y, gamma, center0, center1)
    }
  }

  const contourGenerator = d3.contours().size([width, height]).thresholds([0])
  const contour = contourGenerator([...values])
  const path = d3
    .line<[number, number]>()
    .x((d) => xScale((d[0] / resolution) * 8))
    .y((d) => yScale((d[1] / resolution) * 8))
    .curve(d3.curveBasis)

  const contourPath =
    contour.length === 0
      ? ''
      : contour
          .flatMap((c) => {
            const ring = c.coordinates[0]
            if (!ring) return []
            return ring.map((segment) =>
              path(segment as [number, number][]) ?? '',
            )
          })
          .join(' ')

  return (
    <InteractivePanel
      title="Wrap a curved boundary"
      description="Drag γ — high values hug individual points, low values smooth the curve"
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_200px]">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="h-auto w-full"
          role="img"
          aria-label="RBF kernel SVM decision boundary"
        >
          <path
            d={contourPath}
            fill="none"
            stroke="var(--ml-decision-boundary)"
            strokeWidth={2.5}
          />
          {KERNEL_SVM_DATA.map((point, index) => (
            <circle
              key={index}
              cx={xScale(point.x)}
              cy={yScale(point.y)}
              r={6}
              fill={
                point.label === 1 ? 'var(--ml-class-1)' : 'var(--ml-class-0)'
              }
              opacity={0.9}
            />
          ))}
          <circle
            cx={xScale(center0.x)}
            cy={yScale(center0.y)}
            r={4}
            fill="none"
            stroke="var(--ml-class-0)"
            strokeWidth={2}
            strokeDasharray="3 3"
          />
          <circle
            cx={xScale(center1.x)}
            cy={yScale(center1.y)}
            r={4}
            fill="none"
            stroke="var(--ml-class-1)"
            strokeWidth={2}
            strokeDasharray="3 3"
          />
          <line
            x1={MARGIN.left}
            x2={WIDTH - MARGIN.right}
            y1={HEIGHT - MARGIN.bottom}
            y2={HEIGHT - MARGIN.bottom}
            stroke="var(--ml-axis)"
          />
          <line
            x1={MARGIN.left}
            x2={MARGIN.left}
            y1={MARGIN.top}
            y2={HEIGHT - MARGIN.bottom}
            stroke="var(--ml-axis)"
          />
        </svg>
        <div className="flex flex-col gap-5">
          <div className="space-y-2">
            <Label>
              γ (<MathFormula>{`\\gamma = ${gamma.toFixed(2)}`}</MathFormula>)
            </Label>
            <Slider
              min={0.05}
              max={2}
              step={0.05}
              value={[gamma]}
              onValueChange={([value]) => onGammaChange(value)}
            />
          </div>
        </div>
      </div>

      <HyperparameterNotes
        notes={[
          {
            name: 'γ (gamma)',
            text: 'Controls how far each training point\'s influence reaches. A high γ means each point only affects a small nearby area, creating a tight, wiggly boundary that can overfit. A low γ spreads influence wider, producing a smoother boundary that may miss fine detail but generalizes better.',
          },
        ]}
      />
    </InteractivePanel>
  )
}
