import * as d3 from 'd3'

import { HyperparameterNotes, InteractivePanel } from '@/components/ml-explainer'
import { MathFormula } from '@/components/ml-explainer/math'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { LINEAR_SVM_DATA } from '@/lib/ml/data'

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

function lineIntercept(slope: number) {
  return 2.8 - slope * 3.5
}

function signedDistance(
  point: { x: number; y: number; label: 0 | 1 },
  slope: number,
  intercept: number,
) {
  const raw = point.y - (slope * point.x + intercept)
  return point.label === 1 ? raw : -raw
}

type MarginExplorerProps = {
  slope: number
  onSlopeChange: (value: number) => void
}

export default function MarginExplorer({
  slope,
  onSlopeChange,
}: MarginExplorerProps) {
  const intercept = lineIntercept(slope)

  const margin = 0.8
  const distances = LINEAR_SVM_DATA.map((point) => ({
    point,
    dist: signedDistance(point, slope, intercept),
  }))
  const minPositive = Math.min(
    ...distances.filter((d) => d.dist > 0).map((d) => d.dist),
  )
  const svPoints = distances
    .filter((d) => Math.abs(d.dist - minPositive) < 0.25)
    .map((d) => d.point)

  return (
    <InteractivePanel
      title="Find the widest street"
      description="Tilt the line — only one angle maximizes the gap between healthy and diseased clusters"
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_200px]">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="h-auto w-full"
          role="img"
          aria-label="SVM maximum margin visualization"
        >
          <line
            x1={xScale(0)}
            y1={yScale(slope * 0 + intercept - margin)}
            x2={xScale(8)}
            y2={yScale(slope * 8 + intercept - margin)}
            stroke="var(--ml-margin)"
            strokeWidth={1.5}
            strokeDasharray="6 4"
            opacity={0.6}
          />
          <line
            x1={xScale(0)}
            y1={yScale(slope * 0 + intercept + margin)}
            x2={xScale(8)}
            y2={yScale(slope * 8 + intercept + margin)}
            stroke="var(--ml-margin)"
            strokeWidth={1.5}
            strokeDasharray="6 4"
            opacity={0.6}
          />
          <line
            x1={xScale(0)}
            y1={yScale(intercept)}
            x2={xScale(8)}
            y2={yScale(slope * 8 + intercept)}
            stroke="var(--ml-decision-boundary)"
            strokeWidth={2.5}
          />
          {LINEAR_SVM_DATA.map((point, index) => {
            const isSupportVector = svPoints.includes(point)
            return (
              <circle
                key={index}
                cx={xScale(point.x)}
                cy={yScale(point.y)}
                r={isSupportVector ? 9 : 6}
                fill={
                  point.label === 1 ? 'var(--ml-class-1)' : 'var(--ml-class-0)'
                }
                stroke={isSupportVector ? 'var(--ml-support-vector)' : 'none'}
                strokeWidth={isSupportVector ? 3 : 0}
                opacity={0.9}
              />
            )
          })}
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
          <text
            x={(WIDTH - MARGIN.left - MARGIN.right) / 2 + MARGIN.left}
            y={HEIGHT - 8}
            textAnchor="middle"
            className="fill-muted-foreground text-[11px]"
          >
            Feature x₁
          </text>
          <text
            x={14}
            y={(HEIGHT - MARGIN.top - MARGIN.bottom) / 2 + MARGIN.top}
            textAnchor="middle"
            transform={`rotate(-90, 14, ${(HEIGHT - MARGIN.top - MARGIN.bottom) / 2 + MARGIN.top})`}
            className="fill-muted-foreground text-[11px]"
          >
            Feature x₂
          </text>
        </svg>
        <div className="flex flex-col gap-5">
          <div className="space-y-2">
            <Label>
              Boundary slope (<MathFormula>{`m = ${slope.toFixed(2)}`}</MathFormula>)
            </Label>
            <Slider
              min={0.3}
              max={1.5}
              step={0.05}
              value={[slope]}
              onValueChange={([value]) => onSlopeChange(value)}
            />
          </div>
          <div className="flex flex-col gap-1 text-xs">
            <span className="flex items-center gap-2">
              <span className="size-3 rounded-full bg-ml-class-0" />
              Class 0
            </span>
            <span className="flex items-center gap-2">
              <span className="size-3 rounded-full bg-ml-class-1" />
              Class 1
            </span>
            <span className="flex items-center gap-2">
              <span className="size-3 rounded-full bg-ml-class-0 ring-2 ring-ml-support-vector" />
              Support vector
            </span>
          </div>
        </div>
      </div>

      <HyperparameterNotes
        notes={[
          {
            name: 'Boundary slope',
            text: 'The angle of the line that separates the two classes. An SVM picks the slope that gives the widest gap (margin) between classes while still separating them. A bad slope either misclassifies points or leaves a narrow margin that may not generalize well.',
          },
        ]}
      />
    </InteractivePanel>
  )
}
