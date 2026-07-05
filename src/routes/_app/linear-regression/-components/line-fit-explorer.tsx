import * as d3 from 'd3'

import { HyperparameterNotes, InteractivePanel } from '@/components/ml-explainer'
import { MathFormula } from '@/components/ml-explainer/math'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { HOUSE_PRICE_DATA } from '@/lib/ml/data'
import {
  mse,
  normalEquation,
  predictRegression,
  rSquared,
  rmse,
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
  .domain([0.3, 1.15])
  .range([HEIGHT - MARGIN.bottom, MARGIN.top])

type LineFitExplorerProps = {
  weight: number
  bias: number
  onWeightChange: (value: number) => void
  onBiasChange: (value: number) => void
}

export default function LineFitExplorer({
  weight,
  bias,
  onWeightChange,
  onBiasChange,
}: LineFitExplorerProps) {
  const currentMse = mse(HOUSE_PRICE_DATA, weight, bias)
  const currentRmse = rmse(HOUSE_PRICE_DATA, weight, bias)
  const currentR2 = rSquared(HOUSE_PRICE_DATA, weight, bias)

  const linePoints = d3.range(0, 1.001, 0.01).map((x) => ({
    x,
    y: predictRegression(x, weight, bias),
  }))
  const linePath =
    d3
      .line<{ x: number; y: number }>()
      .x((d) => xScale(d.x))
      .y((d) => yScale(d.y))
      .curve(d3.curveMonotoneX)(linePoints) ?? ''

  const optimal = normalEquation(HOUSE_PRICE_DATA)

  return (
    <InteractivePanel
      title="Fit the price line"
      description="Each dot is a sold home. Try to match the trend by adjusting slope and intercept."
    >
      <div className="grid gap-6">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="h-auto w-full"
          role="img"
          aria-label="Linear regression line fit with residuals"
        >
          <path
            d={linePath}
            fill="none"
            stroke="var(--ml-regression-line)"
            strokeWidth={2.5}
          />
          {HOUSE_PRICE_DATA.map((point, index) => {
            const predicted = predictRegression(point.x, weight, bias)
            const residual = point.y - predicted
            return (
              <g key={index}>
                <line
                  x1={xScale(point.x)}
                  y1={yScale(point.y)}
                  x2={xScale(point.x)}
                  y2={yScale(predicted)}
                  stroke="var(--ml-residual)"
                  strokeWidth={1.5}
                  strokeDasharray="4 3"
                  opacity={0.8}
                />
                <circle
                  cx={xScale(point.x)}
                  cy={yScale(point.y)}
                  r={7}
                  fill="var(--ml-class-0)"
                  opacity={0.85}
                />
                {Math.abs(residual) > 0.08 ? (
                  <title>
                    Residual: {residual > 0 ? '+' : ''}
                    {(residual * 100).toFixed(0)}k
                  </title>
                ) : null}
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
            Home size (normalized)
          </text>
          <text
            x={14}
            y={(HEIGHT - MARGIN.top - MARGIN.bottom) / 2 + MARGIN.top}
            textAnchor="middle"
            transform={`rotate(-90, 14, ${(HEIGHT - MARGIN.top - MARGIN.bottom) / 2 + MARGIN.top})`}
            className="fill-muted-foreground text-[11px]"
          >
            Price ($100k)
          </text>
        </svg>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label>
              Weight / slope (
              <MathFormula>{`w = ${weight.toFixed(2)}`}</MathFormula>)
            </Label>
            <Slider
              min={-0.5}
              max={1.5}
              step={0.01}
              value={[weight]}
              onValueChange={([value]) => onWeightChange(value)}
            />
          </div>
          <div className="space-y-2">
            <Label>
              Bias / intercept (
              <MathFormula>{`b = ${bias.toFixed(2)}`}</MathFormula>)
            </Label>
            <Slider
              min={-0.2}
              max={0.8}
              step={0.01}
              value={[bias]}
              onValueChange={([value]) => onBiasChange(value)}
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="bg-muted/50 rounded-lg px-4 py-3 text-center">
            <p className="text-muted-foreground text-xs">MSE</p>
            <p className="text-lg font-semibold">{currentMse.toFixed(4)}</p>
          </div>
          <div className="bg-muted/50 rounded-lg px-4 py-3 text-center">
            <p className="text-muted-foreground text-xs">RMSE</p>
            <p className="text-lg font-semibold">
              ${(currentRmse * 100).toFixed(0)}k
            </p>
          </div>
          <div className="bg-muted/50 rounded-lg px-4 py-3 text-center">
            <p className="text-muted-foreground text-xs">R²</p>
            <p className="text-lg font-semibold">{currentR2.toFixed(3)}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              onWeightChange(0)
              onBiasChange(0.7)
            }}
          >
            Flat line (w=0)
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              onWeightChange(0.3)
              onBiasChange(0.5)
            }}
          >
            Underfit
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              onWeightChange(optimal.weight)
              onBiasChange(optimal.bias)
            }}
          >
            Best fit (normal equation)
          </Button>
        </div>

        <HyperparameterNotes
          notes={[
            {
              name: 'Weight (w)',
              text: 'The slope of the line — how much predicted price rises per unit of home size. Too shallow and you underfit; too steep and residuals balloon on larger homes.',
            },
            {
              name: 'Bias (b)',
              text: 'The intercept — predicted price when size is zero (after normalization). Shifts the whole line up or down without changing its tilt.',
            },
          ]}
        />
      </div>
    </InteractivePanel>
  )
}
