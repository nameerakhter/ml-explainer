import { useState } from 'react'

import { Playground, Readout, Stat, TryThis, Value } from '@/components/lesson'
import { DataPoint, ParamSlider, Plot } from '@/components/viz'
import { confusionAt, EMAILS, EMAIL_COUNT, metricsOf } from '@/lib/ml/classification-metrics'
import { cn } from '@/lib/utils'

const DEFAULT_THRESHOLD = 0.5
const emails = EMAILS.strong

const percent = (value: number) => `${Math.round(value * 100)}%`

export default function ThresholdExplorer() {
  const [threshold, setThreshold] = useState(DEFAULT_THRESHOLD)
  const [seen, setSeen] = useState({ nothing: false, recall: false, precision: false })

  const c = confusionAt(emails, threshold)
  const m = metricsOf(c)
  const flagged = c.tp + c.fp
  const spamTotal = c.tp + c.fn

  function change(value: number) {
    setThreshold(value)
    const next = metricsOf(confusionAt(emails, value))
    setSeen((s) => ({
      nothing: s.nothing || (value >= 0.99 && next.accuracy > 0.8),
      recall: s.recall || next.recall >= 0.9,
      precision: s.precision || (next.precision !== null && next.precision >= 0.9),
    }))
  }

  function reset() {
    setThreshold(DEFAULT_THRESHOLD)
    setSeen({ nothing: false, recall: false, precision: false })
  }

  return (
    <Playground
      title="Move the threshold"
      description={`A spam filter scores ${EMAIL_COUNT} emails from 0 to 1. Every email at or above the threshold is flagged as spam. 15% of the emails really are spam.`}
      onReset={reset}
      legend={[
        { label: 'Really spam', color: 'var(--viz-class-b)', shape: 'triangle' },
        { label: 'Really fine', color: 'var(--viz-class-a)', shape: 'circle' },
        { label: 'Threshold', color: 'var(--primary)', shape: 'line' },
        { label: 'Flagged as spam', color: 'var(--viz-highlight)', shape: 'area' },
      ]}
      readout={
        <Readout>
          <p>
            At threshold <Value>{threshold.toFixed(2)}</Value> the filter flags <Value>{flagged}</Value> emails.{' '}
            <Value>{c.tp}</Value> of them are really spam and <Value>{c.fp}</Value> are fine emails sent to the spam
            folder by mistake. It misses <Value>{c.fn}</Value> of the {spamTotal} real spam emails.
          </p>
          <p>
            Accuracy is <Value>{percent(m.accuracy)}</Value>.{' '}
            {flagged === 0
              ? 'The filter flags nothing, yet it is still “right” on every fine email. That is the accuracy trap: with 85% fine emails, doing nothing scores 85%.'
              : m.recall >= 0.9
                ? 'It catches almost all the spam, but many fine emails are flagged too.'
                : m.precision !== null && m.precision >= 0.9
                  ? 'Nearly everything it flags is spam, but it lets most spam through.'
                  : 'Try the two ends of the slider to see the trade-off.'}
          </p>
        </Readout>
      }
      controls={
        <>
          <ParamSlider
            className="sm:col-span-2"
            label="Threshold"
            description="Higher: the filter needs more evidence before it flags an email."
            min={0}
            max={1}
            step={0.01}
            value={threshold}
            onChange={change}
            format={(v) => v.toFixed(2)}
            valueText={(v) => `${v.toFixed(2)}: flags ${confusionAt(emails, v).tp + confusionAt(emails, v).fp} emails`}
          />
          <table className="sm:col-span-2 w-full table-fixed border-separate border-spacing-1 text-center text-sm">
            <caption className="pb-1 text-left text-xs text-muted-foreground">
              Confusion matrix: every email lands in exactly one box
            </caption>
            <thead>
              <tr className="text-xs text-muted-foreground">
                <td />
                <th scope="col" className="px-1 pb-1 font-medium">
                  Flagged as spam
                </th>
                <th scope="col" className="px-1 pb-1 font-medium">
                  Not flagged
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row" className="pr-1 text-left text-xs font-medium text-muted-foreground">
                  Really spam
                </th>
                <Cell good label="Caught (true positive)" value={c.tp} />
                <Cell label="Missed (false negative)" value={c.fn} />
              </tr>
              <tr>
                <th scope="row" className="pr-1 text-left text-xs font-medium text-muted-foreground">
                  Really fine
                </th>
                <Cell label="False alarm (false positive)" value={c.fp} />
                <Cell good label="Correctly passed (true negative)" value={c.tn} />
              </tr>
            </tbody>
          </table>
          <div className="grid grid-cols-3 gap-2 sm:col-span-2">
            <Stat
              label="Accuracy"
              value={percent(m.accuracy)}
              hint="right calls out of all emails"
            />
            <Stat
              label="Precision"
              value={m.precision === null ? '—' : percent(m.precision)}
              hint={flagged === 0 ? 'nothing flagged' : `${c.tp} of ${flagged} flagged are spam`}
            />
            <Stat label="Recall" value={percent(m.recall)} hint={`${c.tp} of ${spamTotal} spam caught`} />
          </div>
        </>
      }
      footer={
        <>
          <TryThis done={seen.nothing}>Slide the threshold to 1. Accuracy stays above 80%. Why?</TryThis>
          <TryThis done={seen.recall}>Find a threshold that catches at least 90% of the spam. What happens to the false alarms?</TryThis>
          <TryThis done={seen.precision}>Find a threshold where at least 90% of flagged emails are really spam. What happens to recall?</TryThis>
        </>
      }
    >
      <Plot
        label="Spam scores of 300 emails. Spam is drawn as triangles, fine emails as circles. The threshold line splits flagged from not flagged."
        xDomain={[0, 1]}
        yDomain={[0, 1]}
        xLabel="Spam score from the model"
        yTickFormat={() => ''}
        yTicks={1}
        grid={false}
        aspectRatio={2.4}
        minHeight={190}
      >
        {({ x, margin, innerHeight }) => (
          <>
            <rect
              x={x(threshold)}
              y={margin.top}
              width={Math.max(0, x(1) - x(threshold))}
              height={innerHeight}
              fill="var(--viz-highlight)"
              opacity={0.12}
            />
            {emails
              .filter((e) => !e.spam)
              .map((e, i) => (
                <DataPoint key={`f${i}`} x={e.score} y={0.04 + 0.92 * e.jitter} color="var(--viz-class-a)" radius={3} opacity={0.55} />
              ))}
            {emails
              .filter((e) => e.spam)
              .map((e, i) => (
                <DataPoint key={`s${i}`} x={e.score} y={0.04 + 0.92 * e.jitter} shape="triangle" color="var(--viz-class-b)" radius={4.5} opacity={0.9} />
              ))}
            <line x1={x(threshold)} x2={x(threshold)} y1={margin.top} y2={margin.top + innerHeight} stroke="var(--primary)" strokeWidth={2.5} />
            <text
              x={Math.min(x(1) - 4, x(threshold) + 6)}
              y={margin.top + 12}
              textAnchor={x(threshold) > x(1) - 90 ? 'end' : 'start'}
              className="fill-foreground text-[11px] font-semibold"
            >
              {x(threshold) > x(1) - 90 ? '' : 'flagged as spam →'}
            </text>
          </>
        )}
      </Plot>
    </Playground>
  )
}

function Cell({ label, value, good = false }: { label: string; value: number; good?: boolean }) {
  return (
    <td className={cn('rounded-md p-2 ', good ? 'bg-success/15' : 'bg-viz-error/15')}>
      <span className="tabular block text-xl font-semibold">{value}</span>
      <span className="block text-[11px]/tight text-muted-foreground">{label}</span>
    </td>
  )
}
