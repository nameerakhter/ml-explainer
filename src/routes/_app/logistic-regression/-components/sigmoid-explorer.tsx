import * as d3 from 'd3'

import { HyperparameterNotes, InteractivePanel } from '@/components/ml-explainer'
import { MathFormula } from '@/components/ml-explainer/math'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { sigmoid } from '@/lib/ml/math'

const WIDTH = 560
const HEIGHT = 280
const MARGIN = { top: 20, right: 24, bottom: 40, left: 48 }

const xScale = d3
  .scaleLinear()
  .domain([-6, 6])
  .range([MARGIN.left, WIDTH - MARGIN.right])

const yScale = d3
  .scaleLinear()
  .domain([0, 1])
  .range([HEIGHT - MARGIN.bottom, MARGIN.top])

type SigmoidExplorerProps = {
  weight: number
  bias: number
  onWeightChange: (value: number) => void
  onBiasChange: (value: number) => void
}

export default function SigmoidExplorer({
  weight,
  bias,
  onWeightChange,
  onBiasChange,
}: SigmoidExplorerProps) {
  const sigmoidPoints = d3.range(-6, 6.05, 0.05).map((z) => ({
    z,
    p: sigmoid(weight * z + bias),
  }))
  const sigmoidPath =
    d3
      .line<{ z: number; p: number }>()
      .x((d) => xScale(d.z))
      .y((d) => yScale(d.p))
      .curve(d3.curveMonotoneX)(sigmoidPoints) ?? ''

  const xTicks = xScale.ticks(6)
  const yTicks = yScale.ticks(5)

  return (
    <InteractivePanel
      title="Try the confidence dial yourself"
      description="Move the sliders — weight tilts the curve, bias slides it left or right"
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_200px]">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="h-auto w-full"
          role="img"
          aria-label="Sigmoid function plot"
        >
          {yTicks.map((tick) => (
            <line
              key={`grid-y-${tick}`}
              x1={MARGIN.left}
              x2={WIDTH - MARGIN.right}
              y1={yScale(tick)}
              y2={yScale(tick)}
              stroke="var(--ml-grid)"
              strokeDasharray="4 4"
            />
          ))}
          {xTicks.map((tick) => (
            <line
              key={`grid-x-${tick}`}
              x1={xScale(tick)}
              x2={xScale(tick)}
              y1={MARGIN.top}
              y2={HEIGHT - MARGIN.bottom}
              stroke="var(--ml-grid)"
              strokeDasharray="4 4"
            />
          ))}
          <line
            x1={MARGIN.left}
            x2={WIDTH - MARGIN.right}
            y1={yScale(0.5)}
            y2={yScale(0.5)}
            stroke="var(--ml-margin)"
            strokeDasharray="6 4"
            strokeWidth={1.5}
          />
          <path
            d={sigmoidPath}
            fill="none"
            stroke="var(--ml-sigmoid)"
            strokeWidth={3}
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
          {xTicks.map((tick) => (
            <text
              key={`x-label-${tick}`}
              x={xScale(tick)}
              y={HEIGHT - MARGIN.bottom + 20}
              textAnchor="middle"
              className="fill-muted-foreground text-[10px]"
            >
              {tick}
            </text>
          ))}
          {yTicks.map((tick) => (
            <text
              key={`y-label-${tick}`}
              x={MARGIN.left - 10}
              y={yScale(tick)}
              textAnchor="end"
              dominantBaseline="middle"
              className="fill-muted-foreground text-[10px]"
            >
              {tick}
            </text>
          ))}
          <text
            x={(WIDTH - MARGIN.left - MARGIN.right) / 2 + MARGIN.left}
            y={HEIGHT - 6}
            textAnchor="middle"
            className="fill-muted-foreground text-[11px]"
          >
            z = w · x + b
          </text>
          <text
            x={14}
            y={(HEIGHT - MARGIN.top - MARGIN.bottom) / 2 + MARGIN.top}
            textAnchor="middle"
            transform={`rotate(-90, 14, ${(HEIGHT - MARGIN.top - MARGIN.bottom) / 2 + MARGIN.top})`}
            className="fill-muted-foreground text-[11px]"
          >
            P(y=1)
          </text>
        </svg>
        <div className="flex flex-col gap-5">
          <div className="space-y-2">
            <Label htmlFor="sigmoid-weight">
              Weight (<MathFormula>{`w = ${weight.toFixed(2)}`}</MathFormula>)
            </Label>
            <Slider
              id="sigmoid-weight"
              min={-3}
              max={3}
              step={0.1}
              value={[weight]}
              onValueChange={([value]) => onWeightChange(value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="sigmoid-bias">
              Bias (<MathFormula>{`b = ${bias.toFixed(2)}`}</MathFormula>)
            </Label>
            <Slider
              id="sigmoid-bias"
              min={-3}
              max={3}
              step={0.1}
              value={[bias]}
              onValueChange={([value]) => onBiasChange(value)}
            />
          </div>
        </div>
      </div>

      <HyperparameterNotes
        notes={[
          {
            name: 'Weight (w)',
            text: 'Controls how strongly the input affects the predicted probability. A larger weight makes the S-curve steeper — small changes in x cause bigger jumps in probability. A positive weight means higher x pushes toward class 1; a negative weight pushes toward class 0. If weight is 0, the model ignores the feature.',
          },
          {
            name: 'Bias (b)',
            text: 'Shifts the curve left or right without changing its steepness. It sets the model\'s baseline: where the predicted probability is 0.5 before the feature value matters. Think of it as the default tendency toward one class.',
          },
        ]}
      />
    </InteractivePanel>
  )
}
