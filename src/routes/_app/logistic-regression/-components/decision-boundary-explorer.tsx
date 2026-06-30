import * as d3 from 'd3'

import { HyperparameterNotes, InteractivePanel } from '@/components/ml-explainer'
import { MathFormula } from '@/components/ml-explainer/math'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { SPAM_DATA } from '@/lib/ml/data'
import {
  accuracy,
  averageLogLoss,
  predictLabel,
  predictProbability,
} from '@/lib/ml/math'

const WIDTH = 560
const HEIGHT = 300
const MARGIN = { top: 20, right: 24, bottom: 44, left: 48 }

const xScale = d3
  .scaleLinear()
  .domain([0, 1])
  .range([MARGIN.left, WIDTH - MARGIN.right])

const yScale = d3
  .scaleLinear()
  .domain([0, 1])
  .range([HEIGHT - MARGIN.bottom, MARGIN.top])

type DecisionBoundaryExplorerProps = {
  weight: number
  bias: number
  onWeightChange: (value: number) => void
  onBiasChange: (value: number) => void
}

export default function DecisionBoundaryExplorer({
  weight,
  bias,
  onWeightChange,
  onBiasChange,
}: DecisionBoundaryExplorerProps) {
  const boundaryX =
    Math.abs(weight) < 1e-6 ? null : (0.5 - bias) / weight

  const logLoss = averageLogLoss(SPAM_DATA, weight, bias)
  const acc = accuracy(SPAM_DATA, weight, bias)

  const sigmoidPoints = d3.range(0, 1.001, 0.01).map((x) => ({
    x,
    p: predictProbability(x, weight, bias),
  }))
  const sigmoidPath =
    d3
      .line<{ x: number; p: number }>()
      .x((d) => xScale(d.x))
      .y((d) => yScale(d.p))
      .curve(d3.curveMonotoneX)(sigmoidPoints) ?? ''

  return (
    <InteractivePanel
      title="Fit the spam filter"
      description="Each dot is an email. Try to separate red (spam) from blue (inbox) by moving the boundary."
    >
      <div className="grid gap-6">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="h-auto w-full"
          role="img"
          aria-label="Logistic regression decision boundary"
        >
          <line
            x1={MARGIN.left}
            x2={WIDTH - MARGIN.right}
            y1={yScale(0.5)}
            y2={yScale(0.5)}
            stroke="var(--ml-margin)"
            strokeDasharray="6 4"
          />
          <path
            d={sigmoidPath}
            fill="none"
            stroke="var(--ml-sigmoid)"
            strokeWidth={2.5}
          />
          {boundaryX !== null && boundaryX >= 0 && boundaryX <= 1 ? (
            <line
              x1={xScale(boundaryX)}
              x2={xScale(boundaryX)}
              y1={MARGIN.top}
              y2={HEIGHT - MARGIN.bottom}
              stroke="var(--ml-decision-boundary)"
              strokeWidth={2}
              strokeDasharray="8 4"
            />
          ) : null}
          {SPAM_DATA.map((point, index) => {
            const predicted = predictLabel(point.x, weight, bias)
            const isCorrect = predicted === point.label
            return (
              <g key={index}>
                <circle
                  cx={xScale(point.x)}
                  cy={yScale(point.label)}
                  r={7}
                  fill={
                    point.label === 1 ? 'var(--ml-class-1)' : 'var(--ml-class-0)'
                  }
                  opacity={0.85}
                />
                <line
                  x1={xScale(point.x)}
                  y1={yScale(point.label)}
                  x2={xScale(point.x)}
                  y2={yScale(predictProbability(point.x, weight, bias))}
                  stroke={
                    isCorrect
                      ? 'var(--ml-decision-boundary)'
                      : 'var(--ml-class-1)'
                  }
                  strokeWidth={1.5}
                  strokeDasharray={isCorrect ? undefined : '3 3'}
                  opacity={0.7}
                />
              </g>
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
            Email length (normalized)
          </text>
          <text
            x={14}
            y={(HEIGHT - MARGIN.top - MARGIN.bottom) / 2 + MARGIN.top}
            textAnchor="middle"
            transform={`rotate(-90, 14, ${(HEIGHT - MARGIN.top - MARGIN.bottom) / 2 + MARGIN.top})`}
            className="fill-muted-foreground text-[11px]"
          >
            Label / P(spam)
          </text>
        </svg>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label>
              Weight (<MathFormula>{`w = ${weight.toFixed(2)}`}</MathFormula>)
            </Label>
            <Slider
              min={-8}
              max={8}
              step={0.1}
              value={[weight]}
              onValueChange={([value]) => onWeightChange(value)}
            />
          </div>
          <div className="space-y-2">
            <Label>
              Bias (<MathFormula>{`b = ${bias.toFixed(2)}`}</MathFormula>)
            </Label>
            <Slider
              min={-4}
              max={4}
              step={0.1}
              value={[bias]}
              onValueChange={([value]) => onBiasChange(value)}
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="bg-muted/50 rounded-lg px-4 py-3 text-center">
            <p className="text-muted-foreground text-xs">Log Loss</p>
            <p className="text-lg font-semibold">{logLoss.toFixed(3)}</p>
          </div>
          <div className="bg-muted/50 rounded-lg px-4 py-3 text-center">
            <p className="text-muted-foreground text-xs">Accuracy</p>
            <p className="text-lg font-semibold">
              {(acc * 100).toFixed(1)}%
            </p>
          </div>
          <div className="bg-muted/50 rounded-lg px-4 py-3 text-center">
            <p className="text-muted-foreground text-xs">Decision threshold</p>
            <p className="text-lg font-semibold">0.5</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              onWeightChange(0)
              onBiasChange(0)
            }}
          >
            Reset (w=0, b=0)
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              onWeightChange(6)
              onBiasChange(-2.5)
            }}
          >
            Good fit
          </Button>
        </div>

        <HyperparameterNotes
          notes={[
            {
              name: 'Weight (w)',
              text: 'Sets how much email length affects the spam score. A higher weight means longer emails are more likely labeled spam (if positive). It also moves the decision boundary — the vertical line where the model switches from "not spam" to "spam."',
            },
            {
              name: 'Bias (b)',
              text: 'Shifts the decision boundary without changing how strongly length matters. A more negative bias pushes the boundary right (fewer emails called spam); a more positive bias pushes it left (more emails called spam).',
            },
          ]}
        />
      </div>
    </InteractivePanel>
  )
}
