import * as d3 from 'd3'

import { markerPath, Plot } from '@/components/viz'
import type { Ghost } from '@/lib/ml/training-lab'

const LOG_MIN = -3
const LOG_MAX = 1.3
const GUESS_LOSS = Math.LN2

type LabLossChartProps = {
  trainLoss: number[]
  testLoss: number[]
  showTest: boolean
  ghost: Ghost | null
  summary: string
}

const clampLog = (loss: number) => Math.min(LOG_MAX, Math.max(LOG_MIN, Math.log10(Math.max(loss, 1e-12))))

/**
 * Loss against step on a log axis. Training loss is a solid line, test loss a dashed line.
 * The previous run stays as faded lines for comparison. A dotted line marks 0.69, the loss of guessing.
 */
export default function LabLossChart({ trainLoss, testLoss, showTest, ghost, summary }: LabLossChartProps) {
  const longest = Math.max(trainLoss.length, ghost ? ghost.trainLoss.length : 0)
  const steps = Math.max(300, Math.ceil((longest - 1) / 100) * 100)

  return (
    <div className="flex min-w-0 flex-col gap-1">
      <p className="text-sm font-medium">
        {showTest ? 'Loss on training and test points' : 'Training loss'} (each gridline is 10× smaller)
      </p>
      <Plot
        label={showTest ? 'Training loss and test loss against step, on a log scale' : 'Training loss against step, on a log scale'}
        description={summary}
        xDomain={[0, steps]}
        yDomain={[LOG_MIN, LOG_MAX]}
        xLabel="training step"
        yLabel="loss (log)"
        aspectRatio={1.55}
        minHeight={220}
        maxHeight={300}
        xTicks={4}
        yTicks={5}
        yTickFormat={(v) => String(Number((10 ** v).toPrecision(1)))}
      >
        {({ x, y, clipPath, innerWidth, margin }) => {
          // Draw at most 300 points per line, so long runs stay cheap.
          const series = (values: number[]) => {
            const n = values.length
            const m = Math.min(n, 300)
            const indices = Array.from({ length: m }, (_, k) => Math.round((k * (n - 1)) / Math.max(1, m - 1)))
            return (
              d3
                .line<number>()
                .x((i) => x(i))
                .y((i) => y(clampLog(values[i])))(indices) ?? ''
            )
          }
          const endTrain = trainLoss.length - 1
          return (
            <g aria-hidden="true">
              <line
                x1={margin.left}
                x2={margin.left + innerWidth}
                y1={y(Math.log10(GUESS_LOSS))}
                y2={y(Math.log10(GUESS_LOSS))}
                stroke="var(--viz-axis)"
                strokeDasharray="1 4"
                strokeWidth={1.5}
                strokeLinecap="round"
              />
              <text x={margin.left + innerWidth - 4} y={y(Math.log10(GUESS_LOSS)) - 5} textAnchor="end" fontSize={11} paintOrder="stroke" stroke="var(--background)" strokeWidth={3} strokeLinejoin="round" fill="var(--muted-foreground)">
                0.69 = coin flip
              </text>
              {ghost ? (
                <g opacity={0.35} clipPath={clipPath}>
                  <path d={series(ghost.trainLoss)} fill="none" stroke="var(--viz-model)" strokeWidth={2} />
                  {showTest ? (
                    <path d={series(ghost.testLoss)} fill="none" stroke="var(--viz-error)" strokeWidth={2} strokeDasharray="6 4" />
                  ) : null}
                </g>
              ) : null}
              <path d={series(trainLoss)} fill="none" stroke="var(--viz-model)" strokeWidth={2.5} strokeLinejoin="round" clipPath={clipPath} />
              {showTest ? (
                <path
                  d={series(testLoss)}
                  fill="none"
                  stroke="var(--viz-error)"
                  strokeWidth={2.5}
                  strokeDasharray="6 4"
                  strokeLinejoin="round"
                  clipPath={clipPath}
                />
              ) : null}
              <path
                d={markerPath('circle', 4.5)}
                transform={`translate(${x(endTrain)}, ${y(clampLog(trainLoss[endTrain]))})`}
                fill="var(--viz-model)"
                stroke="var(--background)"
                strokeWidth={1.5}
              />
              {showTest ? (
                <path
                  d={markerPath('square', 4.5)}
                  transform={`translate(${x(endTrain)}, ${y(clampLog(testLoss[endTrain]))})`}
                  fill="var(--viz-error)"
                  stroke="var(--background)"
                  strokeWidth={1.5}
                />
              ) : null}
            </g>
          )
        }}
      </Plot>
    </div>
  )
}
