import { Figure } from '@/components/lesson'
import { DataPoint, Plot, PlotFunction } from '@/components/viz'
import { SMALL_TRAIN_DAYS, TEMP_MAX, TEMP_MIN } from '@/lib/ml/datasets/ice-cream-sales'
import { fitDegree } from '@/lib/ml/overfitting'

const PANELS = [
  { degree: 1, title: 'Underfitting', text: 'Too stiff. Misses the rise and the dip, on old and new days alike.' },
  { degree: 3, title: 'About right', text: 'Follows the pattern, lets the noise go.' },
  { degree: 12, title: 'Overfitting', text: 'Bends to touch the dots. Wild between and beyond them.' },
]

function Panel({ degree, title }: { degree: number; title: string }) {
  const fit = fitDegree(degree)
  return (
    <Plot
      label={`${title}: degree ${degree} curve through the 15 training days`}
      xDomain={[TEMP_MIN, TEMP_MAX]}
      yDomain={[-40, 420]}
      axes={false}
      grid={false}
      aspectRatio={1.4}
      minHeight={110}
      margin={{ top: 6, right: 6, bottom: 6, left: 6 }}
      className="rounded-md bg-muted/40"
    >
      <PlotFunction fn={(t) => Math.max(-200, Math.min(800, fit.predict(t)))} samples={200} />
      {SMALL_TRAIN_DAYS.map((day, i) => (
        <DataPoint key={i} x={day.temp} y={day.sales} radius={3.5} />
      ))}
    </Plot>
  )
}

export default function FitZonesDiagram() {
  return (
    <Figure
      title="Too simple, about right, too flexible"
      legend={[
        { label: 'Training day', color: 'var(--viz-data)', shape: 'circle' },
        { label: 'Model’s curve', color: 'var(--viz-model)', shape: 'line' },
      ]}
      caption="The same 15 days, fitted by three curves of different flexibility."
    >
      <div className="grid gap-4 sm:grid-cols-3">
        {PANELS.map((panel) => (
          <div key={panel.degree} className="flex flex-col gap-2">
            <Panel degree={panel.degree} title={panel.title} />
            <div>
              <p className="text-sm font-semibold">
                {panel.title} <span className="font-normal text-muted-foreground">· degree {panel.degree}</span>
              </p>
              <p className="text-sm/relaxed text-muted-foreground">{panel.text}</p>
            </div>
          </div>
        ))}
      </div>
    </Figure>
  )
}
