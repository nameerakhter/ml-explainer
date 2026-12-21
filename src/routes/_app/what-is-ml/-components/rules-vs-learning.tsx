import { Plus } from 'lucide-react'
import { useState } from 'react'

import { Playground, Readout, TryThis, Value } from '@/components/lesson'
import { Button } from '@/components/ui/button'
import { ParamSlider, Plot } from '@/components/viz'
import { ICE_CREAM_POINTS, REFERENCE_TEMPERATURE } from '@/lib/ml/datasets/ice-cream'
import { createRandom } from '@/lib/ml/seeded-random'
import { fitLine, predictLine, type XY } from '@/lib/ml/simple-line'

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
  const [rule, setRule] = useState<HandRule>({ threshold: 25, high: 120, low: 60 })
  const [revealed, setRevealed] = useState(false)
  const [added, setAdded] = useState<XY[]>([])

  const points = [...ICE_CREAM_POINTS, ...added]
  const learned = fitLine(points, REFERENCE_TEMPERATURE)
  const ruleMiss = averageMiss(points, (t) => handRulePrediction(rule, t))
  const learnedMiss = averageMiss(points, (t) => predictLine(t, learned.w, learned.b, REFERENCE_TEMPERATURE))
  const [t0, t1] = TEMP_DOMAIN

  const addDay = (day: XY) => setAdded((days) => [...days, day])

  const reset = () => {
    setAdded([])
    setRule({ threshold: 25, high: 120, low: 60 })
    setRevealed(false)
  }

  const ruleVerdict =
    ruleMiss < 15 ? 'That is a good rule.' : ruleMiss < 25 ? 'Not bad, but you can do better.' : 'That rule misses a lot.'

  return (
    <Playground
      title="Your rule vs. a learned rule"
      description="Each dot is a past day at the ice-cream cart. Tap the chart to add a new day."
      onReset={reset}
      legend={[
        { label: 'Past day (temperature, cones sold)', color: 'var(--viz-data)', shape: 'circle' },
        { label: 'Day you added', color: 'var(--viz-data)', shape: 'ring' },
        { label: 'Your hand-written rule', color: 'var(--viz-gradient)', shape: 'dashed' },
        ...(revealed ? [{ label: 'Rule the computer learned', color: 'var(--viz-model)', shape: 'line' as const }] : []),
      ]}
      readout={
        <Readout>
          <p>
            Your rule: <em>if it is warmer than {rule.threshold} °C, bring {rule.high} cones; otherwise bring{' '}
            {rule.low}.</em> On these {points.length} days it misses by <Value>{ruleMiss.toFixed(1)}</Value> cones a
            day on average. {ruleVerdict}
          </p>
          {revealed ? (
            <p className="mt-2">
              The computer looked at the same days and found: <em>start at about {Math.round(learned.b)} cones on a
              20 °C day, and add about {learned.w.toFixed(1)} cones for every degree warmer.</em> It misses by{' '}
              <Value>{learnedMiss.toFixed(1)}</Value> cones a day.
              {added.length > 0
                ? ` It used your ${added.length} new day${added.length === 1 ? '' : 's'} too — nobody rewrote it.`
                : ''}
            </p>
          ) : null}
        </Readout>
      }
      controls={
        <>
          <ParamSlider
            label="If warmer than"
            value={rule.threshold}
            min={10}
            max={30}
            step={1}
            format={(v) => `${v} °C`}
            valueText={(v) => `${v} degrees`}
            description="The temperature where your rule switches."
            onChange={(threshold) => setRule({ ...rule, threshold })}
          />
          <ParamSlider
            label="…bring"
            value={rule.high}
            min={0}
            max={200}
            step={5}
            format={(v) => `${v} cones`}
            description="Cones to bring on a warm day."
            onChange={(high) => setRule({ ...rule, high })}
          />
          <ParamSlider
            label="Otherwise bring"
            value={rule.low}
            min={0}
            max={200}
            step={5}
            format={(v) => `${v} cones`}
            description="Cones to bring on a cool day."
            onChange={(low) => setRule({ ...rule, low })}
          />
          <div className="flex flex-wrap items-end gap-2">
            <Button size="lg" onClick={() => setRevealed(true)} disabled={revealed}>
              Let the computer learn
            </Button>
            <Button size="lg" variant="outline" onClick={() => addDay(randomDay(added.length + 1))}>
              <Plus data-icon="inline-start" aria-hidden />
              Add a random day
            </Button>
          </div>
        </>
      }
      footer={
        <>
          <TryThis done={ruleMiss < 15}>Tune your rule until it misses by less than 15 cones a day.</TryThis>
          <TryThis done={revealed}>Press “Let the computer learn” and compare the two misses.</TryThis>
          <TryThis done={revealed && added.length >= 3}>
            Add 3 new days (tap the chart). Watch the learned line move on its own while your rule stays put.
          </TryThis>
        </>
      }
    >
      <Plot
        label={`Chart of ${points.length} days: temperature against cones sold, with your rule${revealed ? ' and the learned line' : ''}. Click to add a day.`}
        xDomain={TEMP_DOMAIN}
        yDomain={CONES_DOMAIN}
        xLabel="Temperature (°C)"
        yLabel="Cones sold"
        xTicks={6}
        className="cursor-crosshair touch-manipulation"
      >
        {({ x, y, clipPath, toData, margin, innerWidth, innerHeight }) => (
          <>
            <rect
              x={margin.left}
              y={margin.top}
              width={innerWidth}
              height={innerHeight}
              fill="transparent"
              onClick={(event) => {
                const point = toData(event.clientX, event.clientY)
                addDay({ x: Math.round(point.x), y: Math.round(point.y) })
              }}
            />
            <path
              d={`M${x(t0)},${y(rule.low)}H${x(rule.threshold)}V${y(rule.high)}H${x(t1)}`}
              fill="none"
              stroke="var(--viz-gradient)"
              strokeWidth={2.5}
              strokeDasharray="6 4"
              clipPath={clipPath}
              pointerEvents="none"
            />
            {revealed ? (
              <line
                x1={x(t0)}
                y1={y(predictLine(t0, learned.w, learned.b, REFERENCE_TEMPERATURE))}
                x2={x(t1)}
                y2={y(predictLine(t1, learned.w, learned.b, REFERENCE_TEMPERATURE))}
                stroke="var(--viz-model)"
                strokeWidth={3}
                strokeLinecap="round"
                clipPath={clipPath}
                pointerEvents="none"
              />
            ) : null}
            <g pointerEvents="none">
              {ICE_CREAM_POINTS.map((p, i) => (
                <circle key={`d${i}`} cx={x(p.x)} cy={y(p.y)} r={6} fill="var(--viz-data)" fillOpacity={0.85} />
              ))}
              {added.map((p, i) => (
                <circle
                  key={`a${i}`}
                  cx={x(p.x)}
                  cy={y(p.y)}
                  r={5.5}
                  fill="var(--background)"
                  stroke="var(--viz-data)"
                  strokeWidth={2.5}
                />
              ))}
            </g>
          </>
        )}
      </Plot>
    </Playground>
  )
}
