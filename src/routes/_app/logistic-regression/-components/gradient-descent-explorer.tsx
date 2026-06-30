import * as d3 from 'd3'
import { useState } from 'react'

import { HyperparameterNotes, InteractivePanel } from '@/components/ml-explainer'
import { MathFormula } from '@/components/ml-explainer/math'
import { Button } from '@/components/ui/button'
import { SPAM_DATA } from '@/lib/ml/data'
import {
  averageLogLoss,
  gradientDescentStep,
  predictProbability,
} from '@/lib/ml/math'

const WIDTH = 560
const HEIGHT = 300
const MARGIN = { top: 20, right: 24, bottom: 44, left: 48 }
const LEARNING_RATE = 2

const xScale = d3
  .scaleLinear()
  .domain([0, 1])
  .range([MARGIN.left, WIDTH - MARGIN.right])

const yScale = d3
  .scaleLinear()
  .domain([0, 1])
  .range([HEIGHT - MARGIN.bottom, MARGIN.top])

type GradientDescentExplorerProps = {
  weight: number
  bias: number
  onWeightChange: (value: number) => void
  onBiasChange: (value: number) => void
}

export default function GradientDescentExplorer({
  weight,
  bias,
  onWeightChange,
  onBiasChange,
}: GradientDescentExplorerProps) {
  const [history, setHistory] = useState<{ step: number; loss: number }[]>([
    { step: 0, loss: averageLogLoss(SPAM_DATA, weight, bias) },
  ])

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

  const lossPath =
    history.length < 2
      ? ''
      : (() => {
          const lossScale = d3
            .scaleLinear()
            .domain([0, Math.max(...history.map((h) => h.loss), 0.7)])
            .range([80, 20])
          const line = d3
            .line<{ step: number; loss: number }>()
            .x(
              (d) =>
                MARGIN.left +
                (d.step / Math.max(history.length - 1, 1)) *
                  (WIDTH - MARGIN.left - MARGIN.right),
            )
            .y((d) => lossScale(d.loss))
            .curve(d3.curveMonotoneX)
          return line(history) ?? ''
        })()

  const runSteps = (steps: number) => {
    let currentWeight = weight
    let currentBias = bias
    const newHistory = [...history]

    for (let i = 0; i < steps; i++) {
      const next = gradientDescentStep(
        SPAM_DATA,
        currentWeight,
        currentBias,
        LEARNING_RATE,
      )
      currentWeight = next.weight
      currentBias = next.bias
      newHistory.push({
        step: newHistory.length,
        loss: averageLogLoss(SPAM_DATA, currentWeight, currentBias),
      })
    }

    onWeightChange(currentWeight)
    onBiasChange(currentBias)
    setHistory(newHistory)
  }

  const reset = () => {
    onWeightChange(0)
    onBiasChange(0)
    setHistory([{ step: 0, loss: averageLogLoss(SPAM_DATA, 0, 0) }])
  }

  const currentLoss = averageLogLoss(SPAM_DATA, weight, bias)

  return (
    <InteractivePanel
      title="Watch the model learn"
      description="Each click runs gradient descent — the S-curve should hug the dots as loss drops"
    >
      <div className="grid gap-6">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="h-auto w-full"
          role="img"
          aria-label="Gradient descent on logistic regression"
        >
          <path
            d={sigmoidPath}
            fill="none"
            stroke="var(--ml-sigmoid)"
            strokeWidth={2.5}
          />
          {SPAM_DATA.map((point, index) => (
            <circle
              key={index}
              cx={xScale(point.x)}
              cy={yScale(point.label)}
              r={6}
              fill={point.label === 1 ? 'var(--ml-class-1)' : 'var(--ml-class-0)'}
              opacity={0.85}
            />
          ))}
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

        <svg
          viewBox={`0 0 ${WIDTH} 100`}
          className="h-auto w-full"
          role="img"
          aria-label="Log loss over gradient descent iterations"
        >
          <path
            d={lossPath}
            fill="none"
            stroke="var(--ml-loss)"
            strokeWidth={2}
          />
          <text
            x={MARGIN.left}
            y={12}
            className="fill-muted-foreground text-[10px]"
          >
            Log loss: {currentLoss.toFixed(4)}
          </text>
          <text
            x={WIDTH - MARGIN.right}
            y={90}
            textAnchor="end"
            className="fill-muted-foreground text-[10px]"
          >
            Iterations
          </text>
        </svg>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => runSteps(1)}>
            1 step
          </Button>
          <Button variant="outline" size="sm" onClick={() => runSteps(25)}>
            25 steps
          </Button>
          <Button variant="outline" size="sm" onClick={() => runSteps(100)}>
            100 steps
          </Button>
          <Button variant="ghost" size="sm" onClick={reset}>
            Reset
          </Button>
        </div>

        <p className="text-muted-foreground text-sm">
          Current model:{' '}
          <MathFormula>{`\\hat{p} = \\sigma(${weight.toFixed(2)} \\cdot x + ${bias.toFixed(2)})`}</MathFormula>
        </p>

        <HyperparameterNotes
          notes={[
            {
              name: 'Weight (w) and bias (b)',
              text: 'These are the values the model learns. Gradient descent adjusts them step by step to lower log loss — nudging weight and bias in the direction that makes better predictions on the training data.',
            },
            {
              name: 'Learning rate (η)',
              text: 'Controls how big each update step is. A larger rate learns faster but can overshoot the best values. A smaller rate is steadier but needs more steps. This demo uses a fixed rate of 2.',
            },
          ]}
        />
      </div>
    </InteractivePanel>
  )
}
