import * as d3 from 'd3'
import { Plus, RotateCcw } from 'lucide-react'
import { useId, useState } from 'react'

import { Axes } from '../../-start-here-kit/axes'
import { VIZ } from '../../-start-here-kit/colors'
import { Legend } from '../../-start-here-kit/legend'
import { ParamSlider } from '../../-start-here-kit/param-slider'
import { Num, Readout } from '../../-start-here-kit/readout'
import { TryThis } from '../../-start-here-kit/try-this'
import { useChartWidth } from '../../-start-here-kit/use-chart-width'

import { InteractivePanel } from '@/components/ml-explainer'
import { Button } from '@/components/ui/button'
import { ICE_CREAM_POINTS, REFERENCE_TEMPERATURE } from '@/lib/ml/datasets/ice-cream'
import { createRandom } from '@/lib/ml/seeded-random'
import { fitLine, predictLine, type XY } from '@/lib/ml/simple-line'

const HEIGHT = 320
const MARGIN = { top: 28, right: 16, bottom: 44, left: 44 }
const TEMP_DOMAIN: [number, number] = [5, 35]
const CONES_DOMAIN: [number, number] = [0, 200]

type HandRule = { threshold: number; high: number; low: number }

function handRulePrediction(rule: HandRule, temperature: number) {
  return temperature > rule.threshold ? rule.high : rule.low
}

function averageMiss(points: XY[], predict: (x: number) => number) {
  if (points.length === 0) return 0
  return points.reduce((sum, p) => sum + Math.abs(predict(p.x) - p.y), 0) / points.length
}

/** A plausible new day, following the same hidden pattern as the real days. */
function randomDay(seed: number): XY {
  const random = createRandom(seed * 7919)
  const temperature = Math.round(8 + random.next() * 26)
  const cones = Math.round(85 + 5 * (temperature - 20) + random.normal(0, 10))
  return { x: temperature, y: Math.max(0, Math.min(195, cones)) }
}

export default function RulesVsLearning() {
  const [ref, width] = useChartWidth()
  const [rule, setRule] = useState<HandRule>({ threshold: 25, high: 120, low: 60 })
  const [revealed, setRevealed] = useState(false)
  const [added, setAdded] = useState<XY[]>([])

  const points = [...ICE_CREAM_POINTS, ...added]
  const learned = fitLine(points, REFERENCE_TEMPERATURE)
  const ruleMiss = averageMiss(points, (t) => handRulePrediction(rule, t))
  const learnedMiss = averageMiss(points, (t) => predictLine(t, learned.w, learned.b, REFERENCE_TEMPERATURE))

  const x = d3.scaleLinear().domain(TEMP_DOMAIN).range([MARGIN.left, width - MARGIN.right])
  const y = d3.scaleLinear().domain(CONES_DOMAIN).range([HEIGHT - MARGIN.bottom, MARGIN.top])

  const [t0, t1] = TEMP_DOMAIN
  const rulePath = [
    `M${x(t0)},${y(rule.low)}`,
    `H${x(rule.threshold)}`,
    `V${y(rule.high)}`,
    `H${x(t1)}`,
  ].join('')
  const learnedY0 = predictLine(t0, learned.w, learned.b, REFERENCE_TEMPERATURE)
  const learnedY1 = predictLine(t1, learned.w, learned.b, REFERENCE_TEMPERATURE)
  // Clip the learned line to the plot area. Clamping each endpoint would bend its slope.
  const clipId = useId()

  const addDay = (day: XY) => setAdded((days) => [...days, day])

  const handleChartClick = (event: React.MouseEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    const temperature = Math.round(x.invert(event.clientX - box.left))
    const cones = Math.round(y.invert(event.clientY - box.top))
    if (temperature < t0 || temperature > t1 || cones < 0 || cones > CONES_DOMAIN[1]) return
    addDay({ x: temperature, y: cones })
  }

  const reset = () => {
    setAdded([])
    setRule({ threshold: 25, high: 120, low: 60 })
    setRevealed(false)
  }

  const ruleVerdict =
    ruleMiss < 15 ? 'That is a good rule.' : ruleMiss < 25 ? 'Not bad, but you can do better.' : 'That rule misses a lot.'

  return (
    <InteractivePanel
      title="Your rule vs. a learned rule"
      description="Each dot is a past day at the ice-cream cart. Tap the chart to add a new day."
    >
      <div className="space-y-5">
        <Legend
          items={[
            { label: 'Past day (temperature, cones sold)', color: VIZ.data, shape: 'dot' },
            { label: 'Day you added', color: VIZ.data, shape: 'ring' },
            { label: 'Your hand-written rule', color: VIZ.gradient, shape: 'dashed' },
            ...(revealed ? [{ label: 'Rule the computer learned', color: VIZ.model, shape: 'line' as const }] : []),
          ]}
        />

        <div ref={ref}>
          <svg
            width={width}
            height={HEIGHT}
            role="img"
            aria-label={`Chart of ${points.length} days: temperature against cones sold, with your rule${revealed ? ' and the learned line' : ''}. Click to add a day.`}
            className="block max-w-full cursor-crosshair touch-manipulation"
            onClick={handleChartClick}
          >
            <defs>
              <clipPath id={clipId}>
                <rect
                  x={MARGIN.left}
                  y={MARGIN.top}
                  width={Math.max(0, width - MARGIN.left - MARGIN.right)}
                  height={HEIGHT - MARGIN.top - MARGIN.bottom}
                />
              </clipPath>
            </defs>
            <Axes x={x} y={y} xLabel="Temperature (°C)" yLabel="Cones sold" />
            <path d={rulePath} fill="none" stroke={VIZ.gradient} strokeWidth={2.5} strokeDasharray="6 4" />
            {revealed ? (
              <line
                x1={x(t0)}
                y1={y(learnedY0)}
                x2={x(t1)}
                y2={y(learnedY1)}
                stroke={VIZ.model}
                strokeWidth={3}
                strokeLinecap="round"
                clipPath={`url(#${clipId})`}
              />
            ) : null}
            {ICE_CREAM_POINTS.map((p, i) => (
              <circle key={`d${i}`} cx={x(p.x)} cy={y(p.y)} r={6} fill={VIZ.data} fillOpacity={0.85} />
            ))}
            {added.map((p, i) => (
              <circle
                key={`a${i}`}
                cx={x(p.x)}
                cy={y(p.y)}
                r={5.5}
                fill="var(--background)"
                stroke={VIZ.data}
                strokeWidth={2.5}
              />
            ))}
          </svg>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          <ParamSlider
            label="If warmer than"
            value={rule.threshold}
            min={10}
            max={30}
            step={1}
            format={(v) => `${v} °C`}
            valueText={(v) => `${v} degrees`}
            onChange={(threshold) => setRule({ ...rule, threshold })}
          />
          <ParamSlider
            label="…bring"
            value={rule.high}
            min={0}
            max={200}
            step={5}
            format={(v) => `${v} cones`}
            onChange={(high) => setRule({ ...rule, high })}
          />
          <ParamSlider
            label="Otherwise bring"
            value={rule.low}
            min={0}
            max={200}
            step={5}
            format={(v) => `${v} cones`}
            onChange={(low) => setRule({ ...rule, low })}
          />
        </div>

        <Readout>
          <p>
            Your rule: <em>if it is warmer than {rule.threshold} °C, bring {rule.high} cones; otherwise bring{' '}
            {rule.low}.</em> On these {points.length} days it misses by <Num>{ruleMiss.toFixed(1)}</Num> cones a day
            on average. {ruleVerdict}
          </p>
          {revealed ? (
            <p className="mt-2">
              The computer looked at the same days and found: <em>start at about {Math.round(learned.b)} cones on a
              20 °C day, and add about {learned.w.toFixed(1)} cones for every degree warmer.</em> It misses by{' '}
              <Num>{learnedMiss.toFixed(1)}</Num> cones a day.
              {added.length > 0 ? ` It used your ${added.length} new day${added.length === 1 ? '' : 's'} too — nobody rewrote it.` : ''}
            </p>
          ) : null}
        </Readout>

        <div className="flex flex-wrap gap-2">
          <Button size="lg" onClick={() => setRevealed(true)} disabled={revealed}>
            Let the computer learn
          </Button>
          <Button size="lg" variant="outline" onClick={() => addDay(randomDay(added.length + 1))} icon={<Plus aria-hidden />}>
            Add a random day
          </Button>
          <Button size="lg" variant="ghost" onClick={reset} icon={<RotateCcw aria-hidden />}>
            Reset
          </Button>
        </div>

        <TryThis
          goals={[
            { id: 'rule', label: 'Tune your rule until it misses by less than 15 cones a day.', done: ruleMiss < 15 },
            { id: 'reveal', label: 'Press “Let the computer learn” and compare the two misses.', done: revealed },
            {
              id: 'add',
              label: 'Add 3 new days (tap the chart). Watch the learned line move on its own while your rule stays put.',
              done: revealed && added.length >= 3,
            },
          ]}
        />
      </div>
    </InteractivePanel>
  )
}
