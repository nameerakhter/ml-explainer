import * as d3 from 'd3'

import { HyperparameterNotes, InteractivePanel } from '@/components/ml-explainer'
import { MathFormula } from '@/components/ml-explainer/math'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { LINEAR_SVM_DATA } from '@/lib/ml/data'

const WIDTH = 520
const HEIGHT = 400
const MARGIN = { top: 20, right: 24, bottom: 44, left: 48 }
const OPTIMAL_SLOPE = 0.85
const OPTIMAL_INTERCEPT = -0.3

const xScale = d3
  .scaleLinear()
  .domain([0, 8])
  .range([MARGIN.left, WIDTH - MARGIN.right])

const yScale = d3
  .scaleLinear()
  .domain([0, 8])
  .range([HEIGHT - MARGIN.bottom, MARGIN.top])

function classify(
  point: { x: number; y: number },
  slope: number,
  intercept: number,
  slack: number,
): 0 | 1 | -1 {
  const value = point.y - (slope * point.x + intercept)
  if (value > slack) return 1
  if (value < -slack) return 0
  return -1 // within margin / misclassified zone
}

type SoftMarginExplorerProps = {
  cParameter: number
  onCChange: (value: number) => void
}

export default function SoftMarginExplorer({
  cParameter,
  onCChange,
}: SoftMarginExplorerProps) {
  const slack = 1.5 / cParameter

  const misclassified = LINEAR_SVM_DATA.filter((point) => {
    const predicted = classify(point, OPTIMAL_SLOPE, OPTIMAL_INTERCEPT, slack)
    return (
      predicted === -1 ||
      (predicted === 1 && point.label === 0) ||
      (predicted === 0 && point.label === 1)
    )
  }).length

  return (
    <InteractivePanel
      title="Turn the strictness dial"
      description="Low C = wider margin, some mistakes OK. High C = tight fit, fewer violations."
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_200px]">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="h-auto w-full"
          role="img"
          aria-label="Soft margin SVM with C parameter"
        >
          <line
            x1={xScale(0)}
            y1={yScale(OPTIMAL_SLOPE * 0 + OPTIMAL_INTERCEPT - slack)}
            x2={xScale(8)}
            y2={yScale(OPTIMAL_SLOPE * 8 + OPTIMAL_INTERCEPT - slack)}
            stroke="var(--ml-margin)"
            strokeDasharray="6 4"
            opacity={0.5}
          />
          <line
            x1={xScale(0)}
            y1={yScale(OPTIMAL_SLOPE * 0 + OPTIMAL_INTERCEPT + slack)}
            x2={xScale(8)}
            y2={yScale(OPTIMAL_SLOPE * 8 + OPTIMAL_INTERCEPT + slack)}
            stroke="var(--ml-margin)"
            strokeDasharray="6 4"
            opacity={0.5}
          />
          <line
            x1={xScale(0)}
            y1={yScale(OPTIMAL_INTERCEPT)}
            x2={xScale(8)}
            y2={yScale(OPTIMAL_SLOPE * 8 + OPTIMAL_INTERCEPT)}
            stroke="var(--ml-decision-boundary)"
            strokeWidth={2.5}
          />
          {LINEAR_SVM_DATA.map((point, index) => {
            const predicted = classify(
              point,
              OPTIMAL_SLOPE,
              OPTIMAL_INTERCEPT,
              slack,
            )
            const isWrong =
              (predicted === 1 && point.label === 0) ||
              (predicted === 0 && point.label === 1)
            const inMargin = predicted === -1

            return (
              <circle
                key={index}
                cx={xScale(point.x)}
                cy={yScale(point.y)}
                r={inMargin || isWrong ? 8 : 6}
                fill={
                  point.label === 1 ? 'var(--ml-class-1)' : 'var(--ml-class-0)'
                }
                stroke={
                  isWrong
                    ? '#000'
                    : inMargin
                      ? 'var(--ml-support-vector)'
                      : 'none'
                }
                strokeWidth={isWrong ? 2 : inMargin ? 2.5 : 0}
                opacity={isWrong ? 0.5 : 0.9}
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
        </svg>
        <div className="flex flex-col gap-5">
          <div className="space-y-2">
            <Label>
              C (<MathFormula>{`C = ${cParameter.toFixed(1)}`}</MathFormula>)
            </Label>
            <Slider
              min={0.1}
              max={10}
              step={0.1}
              value={[cParameter]}
              onValueChange={([value]) => onCChange(value)}
            />
          </div>
          <div className="bg-muted/50 rounded-lg px-3 py-2 text-center">
            <p className="text-muted-foreground text-xs">Margin violations</p>
            <p className="text-lg font-semibold">{misclassified}</p>
          </div>
        </div>
      </div>

      <HyperparameterNotes
        notes={[
          {
            name: 'C (regularization)',
            text: 'Balances margin width against training errors. A high C punishes mistakes heavily — the model keeps a tight margin and tries to classify every point correctly (can overfit noisy data). A low C allows more points inside the margin or on the wrong side, giving a wider, simpler boundary that may generalize better.',
          },
        ]}
      />
    </InteractivePanel>
  )
}
