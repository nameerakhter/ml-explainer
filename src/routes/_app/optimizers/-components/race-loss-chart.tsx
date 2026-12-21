import * as d3 from 'd3'

import { RACER_STYLE } from './racers'

import { markerPath, Plot } from '@/components/viz'
import { excessLoss, type Race } from '@/lib/ml/optimizer-race'
import type { OptimizerName } from '@/lib/ml/optimizers'

const LOG_MIN = -4
const LOG_MAX = 3

type RaceLossChartProps = {
  race: Race
  visible: ReadonlySet<OptimizerName>
}

/** Loss above the lowest possible loss, on a log axis, one line per visible racer. */
export default function RaceLossChart({ race, visible }: RaceLossChartProps) {
  const steps = Math.max(50, Math.ceil(race.step / 50) * 50)
  const racers = race.racers.filter((r) => visible.has(r.name))
  const summary = racers
    .map((r) => `${RACER_STYLE[r.name].label} ${r.diverged ? 'blew up' : excessLoss(race.surface, r.losses[r.losses.length - 1]).toPrecision(2)}`)
    .join(', ')

  return (
    <div className="flex min-w-0 flex-col gap-1">
      <p className="text-sm font-medium">Loss above the lowest point (each gridline is 10× smaller)</p>
      <Plot
        label="Loss against step, one line per optimizer, on a log scale"
        description={`After ${race.step} steps: ${summary}.`}
        xDomain={[0, steps]}
        yDomain={[LOG_MIN, LOG_MAX]}
        xLabel="step"
        yLabel="loss (log)"
        aspectRatio={2}
        minHeight={190}
        maxHeight={260}
        xTicks={4}
        yTicks={7}
        yTickFormat={(v) => String(Number((10 ** v).toPrecision(1)))}
      >
        {({ x, y, clipPath }) => {
          const line = d3
            .line<number>()
            .x((_, i) => x(i))
            .y((loss) => y(Math.min(LOG_MAX, Math.max(LOG_MIN, Math.log10(excessLoss(race.surface, loss))))))
          return (
            <g aria-hidden="true">
              {racers.map((racer) => {
                const style = RACER_STYLE[racer.name]
                const last = racer.losses.length - 1
                const lastY = y(
                  Math.min(LOG_MAX, Math.max(LOG_MIN, Math.log10(excessLoss(race.surface, racer.losses[last])))),
                )
                return (
                  <g key={racer.name}>
                    <path
                      d={line(racer.losses) ?? ''}
                      fill="none"
                      stroke={style.color}
                      strokeWidth={2}
                      strokeLinejoin="round"
                      clipPath={clipPath}
                    />
                    <path
                      d={markerPath(style.shape, 5)}
                      transform={`translate(${x(last)}, ${lastY})`}
                      fill={style.color}
                      stroke="var(--background)"
                      strokeWidth={1.5}
                    />
                  </g>
                )
              })}
            </g>
          )
        }}
      </Plot>
    </div>
  )
}
