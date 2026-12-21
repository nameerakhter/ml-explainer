import * as d3 from 'd3'
import { useState } from 'react'

import { Axes } from '../../-start-here-kit/axes'
import { VIZ } from '../../-start-here-kit/colors'
import { Legend } from '../../-start-here-kit/legend'
import { Num, Readout } from '../../-start-here-kit/readout'
import { TryThis } from '../../-start-here-kit/try-this'
import { useChartWidth } from '../../-start-here-kit/use-chart-width'

import { InteractivePanel } from '@/components/ml-explainer'
import { ICE_CREAM_DAYS, type IceCreamDay } from '@/lib/ml/datasets/ice-cream'
import { correlation } from '@/lib/ml/simple-line'
import { cn } from '@/lib/utils'

type FeatureKey = 'temperature' | 'sunshineHours' | 'rain' | 'weekend' | 'dayOfMonth'

type FeatureInfo = {
  key: FeatureKey
  name: string
  axis: string
  binary: boolean
  domain: [number, number]
}

const FEATURES: FeatureInfo[] = [
  { key: 'temperature', name: 'Temperature', axis: 'Temperature (°C)', binary: false, domain: [8, 32] },
  { key: 'sunshineHours', name: 'Sunshine', axis: 'Hours of sunshine', binary: false, domain: [0, 13] },
  { key: 'rain', name: 'Rain', axis: 'Rain (0 = no, 1 = yes)', binary: true, domain: [-0.5, 1.5] },
  { key: 'weekend', name: 'Weekend', axis: 'Weekend (0 = no, 1 = yes)', binary: true, domain: [-0.5, 1.5] },
  { key: 'dayOfMonth', name: 'Day of month', axis: 'Day of the month', binary: false, domain: [0, 31] },
]

const HEIGHT = 280
const MARGIN = { top: 28, right: 16, bottom: 44, left: 44 }

function featureValue(day: IceCreamDay, key: FeatureKey) {
  return Number(day[key])
}

function strengthWords(r: number) {
  const size = Math.abs(r)
  if (size > 0.8) return 'a strong pattern'
  if (size > 0.5) return 'a clear pattern'
  if (size > 0.25) return 'a weak pattern'
  return 'almost no pattern'
}

function average(values: number[]) {
  return values.length === 0 ? 0 : values.reduce((sum, v) => sum + v, 0) / values.length
}

function describeFeature(feature: FeatureInfo) {
  const xs = ICE_CREAM_DAYS.map((day) => featureValue(day, feature.key))
  const ys = ICE_CREAM_DAYS.map((day) => day.cones)
  const r = correlation(xs, ys)
  if (feature.binary) {
    const yes = average(ICE_CREAM_DAYS.filter((d) => d[feature.key]).map((d) => d.cones))
    const no = average(ICE_CREAM_DAYS.filter((d) => !d[feature.key]).map((d) => d.cones))
    const label = feature.key === 'rain' ? ['Rainy', 'dry'] : ['Weekend', 'weekday']
    return {
      r,
      text: (
        <>
          {label[0]} days sold <Num>{yes.toFixed(0)}</Num> cones on average; {label[1]} days sold{' '}
          <Num>{no.toFixed(0)}</Num>.{' '}
          {Math.abs(r) > 0.5 ? (
            <>On its own, {feature.name.toLowerCase()} shows {strengthWords(r)}.</>
          ) : (
            <>
              That gap is real, but {feature.name.toLowerCase()} is a weaker signal than temperature: the two groups
              overlap a lot.
            </>
          )}
        </>
      ),
    }
  }
  const direction = r > 0 ? 'more' : 'fewer'
  return {
    r,
    text:
      Math.abs(r) > 0.25 ? (
        <>
          Higher {feature.name.toLowerCase()} goes with {direction} cones: the dots rise from left to right. That is{' '}
          {strengthWords(r)}.
        </>
      ) : (
        <>
          The dots are scattered with no clear slope. {feature.name} shows {strengthWords(r)} — knowing it barely helps
          you guess the sales.
        </>
      ),
  }
}

function formatCell(day: IceCreamDay, key: FeatureKey) {
  if (key === 'rain' || key === 'weekend') return day[key] ? 'yes' : 'no'
  return String(day[key])
}

const COLUMNS: { key: FeatureKey; head: string }[] = [
  { key: 'temperature', head: '°C' },
  { key: 'sunshineHours', head: 'Sun h' },
  { key: 'rain', head: 'Rain' },
  { key: 'weekend', head: 'Wknd' },
]

export default function DataExplorer() {
  const [ref, width] = useChartWidth()
  const [featureKey, setFeatureKey] = useState<FeatureKey>('rain')
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [visited, setVisited] = useState<FeatureKey[]>([])

  const feature = FEATURES.find((f) => f.key === featureKey) ?? FEATURES[0]
  const selected = ICE_CREAM_DAYS.find((d) => d.id === selectedId) ?? null
  const description = describeFeature(feature)

  const x = d3.scaleLinear().domain(feature.domain).range([MARGIN.left, width - MARGIN.right])
  const y = d3.scaleLinear().domain([0, 160]).range([HEIGHT - MARGIN.bottom, MARGIN.top])
  // Spread out dots that share the same 0/1 value so they do not hide each other.
  const jitter = (day: IceCreamDay) => (feature.binary ? ((day.id % 5) - 2) * 0.06 : 0)

  const pickFeature = (key: FeatureKey) => {
    setFeatureKey(key)
    if (!visited.includes(key)) setVisited([...visited, key])
  }

  return (
    <InteractivePanel
      title="Your notebook, as data"
      description="Pick a row to find that day in the chart. Pick a feature to put it on the chart's x-axis."
    >
      <div className="space-y-5">
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <div className="border-border max-h-96 overflow-auto rounded-lg border">
            <table className="w-full text-sm">
              <caption className="sr-only">Twelve days of ice-cream sales. Select a row to highlight it.</caption>
              <thead className="bg-muted/60 sticky top-0">
                <tr className="text-muted-foreground text-left text-xs">
                  <th scope="col" className="p-2  font-medium">Day</th>
                  {COLUMNS.map((column) => (
                    <th
                      key={column.key}
                      scope="col"
                      className={cn(
                        'p-2  text-right font-medium',
                        column.key === featureKey && 'text-foreground underline decoration-2 underline-offset-4',
                      )}
                    >
                      {column.head}
                    </th>
                  ))}
                  <th scope="col" className="bg-primary/10 text-foreground p-2  text-right font-semibold">
                    Cones
                  </th>
                </tr>
              </thead>
              <tbody>
                {ICE_CREAM_DAYS.map((day) => {
                  const isSelected = day.id === selectedId
                  return (
                    <tr
                      key={day.id}
                      className={cn(
                        'border-border hover:bg-muted/50 cursor-pointer border-t',
                        isSelected && 'bg-ml-margin/25 hover:bg-ml-margin/30',
                      )}
                      onClick={() => setSelectedId(isSelected ? null : day.id)}
                    >
                      <th scope="row" className="px-2 py-1.5 text-left font-normal whitespace-nowrap">
                        <button
                          type="button"
                          className="focus-visible:ring-ring/50 rounded-sm outline-none focus-visible:ring-3"
                          aria-pressed={isSelected}
                          onClick={(event) => {
                            event.stopPropagation()
                            setSelectedId(isSelected ? null : day.id)
                          }}
                        >
                          {day.label}
                        </button>
                      </th>
                      {COLUMNS.map((column) => (
                        <td
                          key={column.key}
                          className={cn(
                            'px-2 py-1.5 text-right font-mono tabular-nums',
                            column.key === featureKey && 'bg-muted font-semibold',
                          )}
                        >
                          {formatCell(day, column.key)}
                        </td>
                      ))}
                      <td className="bg-primary/5 px-2 py-1.5 text-right font-mono font-semibold tabular-nums">
                        {day.cones}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div className="min-w-0 space-y-3">
            <div role="radiogroup" aria-label="Feature on the x-axis" className="flex flex-wrap gap-1.5">
              {FEATURES.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  role="radio"
                  aria-checked={f.key === featureKey}
                  onClick={() => pickFeature(f.key)}
                  className={cn(
                    'border-border focus-visible:ring-ring/50 min-h-9 rounded-full border px-3 text-sm outline-none focus-visible:ring-3',
                    f.key === featureKey ? 'bg-primary text-primary-foreground border-primary' : 'hover:bg-muted',
                  )}
                >
                  {f.name}
                </button>
              ))}
            </div>
            <Legend
              items={[
                { label: 'One day', color: VIZ.data, shape: 'dot' },
                { label: 'Selected day', color: VIZ.highlight, shape: 'ring' },
              ]}
            />
            <div ref={ref}>
              <svg
                width={width}
                height={HEIGHT}
                role="img"
                aria-label={`Cones sold against ${feature.name.toLowerCase()} for 12 days.`}
                className="block max-w-full"
              >
                <Axes
                  x={x}
                  y={y}
                  xLabel={feature.axis}
                  yLabel="Cones sold (label)"
                  xTicks={feature.binary ? 2 : 6}
                  formatX={(v) => (feature.binary ? (v === 0 || v === 1 ? String(v) : '') : String(v))}
                />
                {ICE_CREAM_DAYS.map((day) => {
                  const isSelected = day.id === selectedId
                  return (
                    <circle
                      key={day.id}
                      cx={x(featureValue(day, feature.key) + jitter(day))}
                      cy={y(day.cones)}
                      r={isSelected ? 9 : 6}
                      fill={VIZ.data}
                      fillOpacity={selected && !isSelected ? 0.5 : 0.9}
                      stroke={isSelected ? VIZ.highlight : 'none'}
                      strokeWidth={4}
                      className="cursor-pointer transition-[r] duration-200"
                      onClick={() => setSelectedId(isSelected ? null : day.id)}
                    />
                  )
                })}
              </svg>
            </div>
          </div>
        </div>

        <Readout>
          <p>{description.text}</p>
          {selected ? (
            <p className="mt-2">
              <strong>{selected.label}</strong> as numbers: features{' '}
              <span className="font-mono tabular-nums">
                [{selected.temperature}, {selected.sunshineHours}, {Number(selected.rain)}, {Number(selected.weekend)}]
              </span>{' '}
              (temperature, sunshine, rain, weekend) → label <Num>{selected.cones}</Num> cones.
            </p>
          ) : (
            <p className="text-muted-foreground mt-2">Select a day in the table to see it as a list of numbers.</p>
          )}
        </Readout>

        <TryThis
          goals={[
            {
              id: 'strong',
              label: 'Find two features that each show a strong pattern with sales.',
              done: visited.includes('temperature') && visited.includes('sunshineHours'),
            },
            {
              id: 'none',
              label: 'Find a feature that tells you almost nothing about sales.',
              done: visited.includes('dayOfMonth'),
            },
            {
              id: 'hottest',
              label: 'Select the hottest day in the table, then find its dot.',
              done: selectedId === 12,
            },
          ]}
        />
      </div>
    </InteractivePanel>
  )
}
