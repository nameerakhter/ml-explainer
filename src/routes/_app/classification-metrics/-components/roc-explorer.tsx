import * as d3 from 'd3'
import { useMemo, useState } from 'react'

import { Playground, Readout, Stat, TryThis, Value } from '@/components/lesson'
import { ParamSlider, Plot } from '@/components/viz'
import { confusionAt, EMAILS, metricsOf, rocCurve, type ModelKind } from '@/lib/ml/classification-metrics'
import { cn } from '@/lib/utils'

const DEFAULT_THRESHOLD = 0.5
const MODEL_LABEL: Record<ModelKind, string> = { strong: 'Strong filter', weak: 'Weak filter' }

export default function RocExplorer() {
  const [model, setModel] = useState<ModelKind>('strong')
  const [threshold, setThreshold] = useState(DEFAULT_THRESHOLD)
  const [seen, setSeen] = useState({ weak: false, corner: false, recall90: false })
  const curves = useMemo(() => ({ strong: rocCurve(EMAILS.strong), weak: rocCurve(EMAILS.weak) }), [])
  const { points, auc } = curves[model]
  const m = metricsOf(confusionAt(EMAILS[model], threshold))

  function record(nextModel: ModelKind, nextThreshold: number) {
    const next = metricsOf(confusionAt(EMAILS[nextModel], nextThreshold))
    setSeen((s) => ({
      weak: s.weak || nextModel === 'weak',
      corner: s.corner || (next.recall >= 0.85 && next.falseAlarmRate <= 0.13 && nextModel === 'strong'),
      recall90: s.recall90 || next.recall >= 0.9,
    }))
  }

  function reset() {
    setModel('strong')
    setThreshold(DEFAULT_THRESHOLD)
    setSeen({ weak: false, corner: false, recall90: false })
  }

  return (
    <Playground
      title="The ROC curve"
      description="Each point on the curve is one threshold. Right: more false alarms. Up: more spam caught. A good filter bulges into the top-left corner."
      onReset={reset}
      legend={[
        { label: 'ROC curve of the filter', color: 'var(--viz-model)', shape: 'line' },
        { label: 'Area under the curve (AUC)', color: 'var(--viz-model)', shape: 'area' },
        { label: 'Guessing at random', color: 'var(--viz-axis)', shape: 'dashed' },
        { label: 'Your threshold', color: 'var(--viz-error)', shape: 'circle' },
      ]}
      readout={
        <Readout>
          <p>
            The {MODEL_LABEL[model].toLowerCase()} has an AUC of <Value>{auc.toFixed(2)}</Value>. At threshold{' '}
            <Value>{threshold.toFixed(2)}</Value> it catches <Value>{Math.round(m.recall * 100)}%</Value> of the spam
            and wrongly flags <Value>{Math.round(m.falseAlarmRate * 100)}%</Value> of the fine emails.{' '}
            {auc > 0.9
              ? 'The curve hugs the top-left corner: you can catch most spam with few false alarms.'
              : 'The curve sits closer to the diagonal. To catch more spam, you must accept many more false alarms.'}
          </p>
        </Readout>
      }
      controls={
        <>
          <div className="flex flex-col gap-1">
            <span id="roc-model" className="text-sm font-medium">
              Filter
            </span>
            <div role="group" aria-labelledby="roc-model" className="flex w-fit rounded-lg border p-0.5">
              {(['strong', 'weak'] as const).map((kind) => (
                <button
                  key={kind}
                  type="button"
                  aria-pressed={model === kind}
                  onClick={() => {
                    setModel(kind)
                    record(kind, threshold)
                  }}
                  className={cn(
                    'rounded-md px-3 py-1 text-sm transition-colors',
                    model === kind ? 'bg-primary text-primary-foreground' : 'hover:bg-muted',
                  )}
                >
                  {MODEL_LABEL[kind]}
                </button>
              ))}
            </div>
          </div>
          <Stat label="AUC" value={auc.toFixed(2)} hint="1 is perfect, 0.5 is guessing" />
          <ParamSlider
            className="sm:col-span-2"
            label="Threshold"
            description="Slide to move the red dot along the curve."
            min={0}
            max={1}
            step={0.01}
            value={threshold}
            onChange={(value) => {
              setThreshold(value)
              record(model, value)
            }}
            format={(v) => v.toFixed(2)}
            valueText={(v) => {
              const k = metricsOf(confusionAt(EMAILS[model], v))
              return `${v.toFixed(2)}: catches ${Math.round(k.recall * 100)} percent of spam, ${Math.round(k.falseAlarmRate * 100)} percent false alarms`
            }}
          />
        </>
      }
      footer={
        <>
          <TryThis done={seen.corner}>With the strong filter, find a threshold that catches at least 85% of spam with at most 13% false alarms.</TryThis>
          <TryThis done={seen.recall90}>Find a threshold that catches 90% of the spam. How many false alarms does it cost?</TryThis>
          <TryThis done={seen.weak}>Switch to the weak filter. How does the curve and the AUC change?</TryThis>
        </>
      }
    >
      <Plot
        label={`ROC curve of the ${MODEL_LABEL[model].toLowerCase()}, AUC ${auc.toFixed(2)}`}
        xDomain={[0, 1]}
        yDomain={[0, 1]}
        xLabel="False-alarm rate (fine emails flagged)"
        yLabel="Recall (spam caught)"
        xTickFormat={(v) => `${Math.round(v * 100)}%`}
        yTickFormat={(v) => `${Math.round(v * 100)}%`}
        aspectRatio={1.15}
        minHeight={260}
        maxHeight={380}
      >
        {({ x, y }) => {
          const line = d3
            .line<(typeof points)[number]>()
            .x((p) => x(p.fpr))
            .y((p) => y(p.tpr))
          const curve = line(points) ?? ''
          return (
            <>
              <path d={`${curve} L${x(1)} ${y(0)} Z`} fill="var(--viz-model)" opacity={0.14} />
              <line x1={x(0)} y1={y(0)} x2={x(1)} y2={y(1)} stroke="var(--viz-axis)" strokeDasharray="5 5" />
              <path d={curve} fill="none" stroke="var(--viz-model)" strokeWidth={2.5} />
              <circle cx={x(m.falseAlarmRate)} cy={y(m.recall)} r={9} fill="none" stroke="var(--viz-error)" strokeWidth={2} />
              <circle cx={x(m.falseAlarmRate)} cy={y(m.recall)} r={4.5} fill="var(--viz-error)" />
            </>
          )
        }}
      </Plot>
    </Playground>
  )
}
