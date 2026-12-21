import { useState } from 'react'

import { Playground, Readout, TryThis, Value } from '@/components/lesson'
import { Checkbox } from '@/components/ui/checkbox'
import { DataPoint, Plot } from '@/components/viz'
import {
  applyScaler,
  FEATURE_LABEL,
  FEATURES,
  fitScaler,
  SCALING_DAYS,
  type FeatureName,
  type ScalingMethod,
} from '@/lib/ml/feature-scaling'
import { cn } from '@/lib/utils'

const METHOD_LABEL: Record<ScalingMethod, string> = {
  raw: 'Raw',
  minmax: 'Min–max (0 to 1)',
  standard: 'Standardize (mean 0, std 1)',
}
const DOMAIN: Record<ScalingMethod, [number, number]> = {
  raw: [-2, 40],
  minmax: [-0.1, 1.1],
  standard: [-3.5, 7.5],
}
/** A festival day: far more visitors than any other day. */
const FESTIVAL = { temp: 24, visitors: 9, sales: 300 }

export default function ScalingExplorer() {
  const [method, setMethod] = useState<ScalingMethod>('raw')
  const [festival, setFestival] = useState(false)
  const [seen, setSeen] = useState({ standard: false, squeeze: false })

  const days = festival ? [...SCALING_DAYS, FESTIVAL] : SCALING_DAYS
  const fits = Object.fromEntries(FEATURES.map((f) => [f, fitScaler(days.map((d) => d[f]))])) as Record<
    FeatureName,
    ReturnType<typeof fitScaler>
  >
  const scaled = (feature: FeatureName, value: number) => applyScaler(value, fits[feature], method)
  /** How much room the 60 ordinary days take up on the axis, in plotted units. */
  const spread = (feature: FeatureName) => {
    const values = SCALING_DAYS.map((d) => scaled(feature, d[feature]))
    return Math.max(...values) - Math.min(...values)
  }
  const domain = DOMAIN[method]

  function update(nextMethod: ScalingMethod, nextFestival: boolean) {
    setSeen((s) => ({
      standard: s.standard || nextMethod === 'standard',
      squeeze: s.squeeze || (nextMethod === 'minmax' && nextFestival),
    }))
  }

  function reset() {
    setMethod('raw')
    setFestival(false)
    setSeen({ standard: false, squeeze: false })
  }

  return (
    <Playground
      title="Two features, one ruler"
      description="Each dot is one day. Both features are drawn on the same axis, so you can see how the scales compare."
      onReset={reset}
      legend={[
        { label: 'Temperature day', color: 'var(--viz-class-a)', shape: 'circle' },
        { label: 'Visitors day', color: 'var(--viz-class-b)', shape: 'triangle' },
        { label: 'Festival day (added)', color: 'var(--viz-error)', shape: 'diamond' },
      ]}
      readout={
        <Readout>
          <p>
            {method === 'raw'
              ? 'Raw numbers: '
              : method === 'minmax'
                ? 'Min–max scaling: '
                : 'Standardized: '}
            the 60 ordinary days spread over <Value>{spread('temp').toFixed(1)}</Value> units for temperature and{' '}
            <Value>{spread('visitors').toFixed(1)}</Value> units for visitors.{' '}
            {method === 'raw'
              ? `Temperature changes about ${(spread('temp') / spread('visitors')).toFixed(0)} times more in raw units, so any method that adds up differences will listen mostly to temperature.`
              : festival && method === 'minmax'
                ? 'One festival day became the maximum, so the other 59 visitor days are squeezed into a small part of 0 to 1.'
                : festival
                  ? 'The festival day stretches the standard deviation, so the ordinary visitor days cover fewer units than before, but they are not squeezed as hard.'
                  : 'Both features now live on a similar scale, so neither one dominates.'}
          </p>
        </Readout>
      }
      controls={
        <>
          <div className="flex flex-col gap-1">
            <span id="scaling-method" className="text-sm font-medium">
              Scaling method
            </span>
            <div role="group" aria-labelledby="scaling-method" className="flex w-fit flex-wrap rounded-lg border p-0.5">
              {(['raw', 'minmax', 'standard'] as const).map((kind) => (
                <button
                  key={kind}
                  type="button"
                  aria-pressed={method === kind}
                  onClick={() => {
                    setMethod(kind)
                    update(kind, festival)
                  }}
                  className={cn(
                    'rounded-md px-3 py-1 text-sm transition-colors',
                    method === kind ? 'bg-primary text-primary-foreground' : 'hover:bg-muted',
                  )}
                >
                  {METHOD_LABEL[kind]}
                </button>
              ))}
            </div>
          </div>
          <label className="flex items-center gap-2 self-end text-sm">
            <Checkbox
              checked={festival}
              onCheckedChange={(checked) => {
                setFestival(checked === true)
                update(method, checked === true)
              }}
            />
            Add one festival day (9,000 visitors)
          </label>
          <div className="overflow-x-auto sm:col-span-2">
            <table className="w-full min-w-72 text-sm">
              <caption className="sr-only">Mean, standard deviation, minimum and maximum of each feature in the plotted units</caption>
              <thead>
                <tr className="text-left text-xs text-muted-foreground">
                  <th className="py-1 font-medium">In plotted units</th>
                  <th className="py-1 text-right font-medium">Mean</th>
                  <th className="py-1 text-right font-medium">Std</th>
                  <th className="py-1 text-right font-medium">Min</th>
                  <th className="py-1 text-right font-medium">Max</th>
                </tr>
              </thead>
              <tbody>
                {FEATURES.map((feature) => {
                  const values = days.map((d) => scaled(feature, d[feature]))
                  const mean = values.reduce((a, b) => a + b, 0) / values.length
                  const std = Math.sqrt(values.reduce((a, b) => a + (b - mean) ** 2, 0) / values.length)
                  return (
                    <tr key={feature} className="border-t">
                      <td className="py-1.5 font-medium">{FEATURE_LABEL[feature]}</td>
                      <td className="py-1.5 text-right"><Value>{mean.toFixed(2)}</Value></td>
                      <td className="py-1.5 text-right"><Value>{std.toFixed(2)}</Value></td>
                      <td className="py-1.5 text-right"><Value>{Math.min(...values).toFixed(2)}</Value></td>
                      <td className="py-1.5 text-right"><Value>{Math.max(...values).toFixed(2)}</Value></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </>
      }
      footer={
        <>
          <TryThis done={seen.standard}>Switch to Standardize. Do both features now have mean 0 and std 1?</TryThis>
          <TryThis done={seen.squeeze}>Choose min–max and add the festival day. What happens to the visitors dots?</TryThis>
        </>
      }
    >
      <Plot
        label={`Temperature and visitors of ${days.length} days on one axis, ${METHOD_LABEL[method]}`}
        xDomain={domain}
        yDomain={[-0.5, 1.5]}
        xLabel={method === 'raw' ? 'Value in original units (°C or thousands of visitors)' : 'Scaled value'}
        yTickFormat={() => ''}
        yTicks={1}
        grid={false}
        aspectRatio={2.6}
        minHeight={190}
        margin={{ left: 80 }}
      >
        {({ x, y, margin, innerWidth }) => (
          <>
            {FEATURES.map((feature, row) => {
              const cy = y(row === 0 ? 1 : 0)
              return (
                <g key={feature}>
                  <line x1={margin.left} x2={margin.left + innerWidth} y1={cy} y2={cy} stroke="var(--viz-grid)" />
                  <text x={margin.left - 8} y={cy} dy="0.32em" textAnchor="end" className="fill-foreground text-[11px] font-medium">
                    {feature === 'temp' ? 'Temperature' : 'Visitors'}
                  </text>
                  {days.map((d, i) => {
                    const isFestival = festival && i === days.length - 1
                    const wobble = ((i * 37) % 11) / 11 - 0.5
                    return feature === 'visitors' && isFestival ? (
                      <DataPoint key={i} x={scaled(feature, d[feature])} y={0 + wobble * 0.25} shape="diamond" color="var(--viz-error)" radius={5.5} />
                    ) : (
                      <DataPoint
                        key={i}
                        x={scaled(feature, d[feature])}
                        y={(row === 0 ? 1 : 0) + wobble * 0.25}
                        shape={feature === 'temp' ? 'circle' : 'triangle'}
                        color={feature === 'temp' ? 'var(--viz-class-a)' : 'var(--viz-class-b)'}
                        radius={3.2}
                        opacity={0.7}
                      />
                    )
                  })}
                </g>
              )
            })}
            <line x1={x(0)} x2={x(0)} y1={y(1.5)} y2={y(-0.5)} stroke="var(--viz-axis)" strokeDasharray="2 3" opacity={0.7} />
          </>
        )}
      </Plot>
    </Playground>
  )
}
