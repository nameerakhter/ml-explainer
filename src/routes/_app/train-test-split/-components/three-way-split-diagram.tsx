import { Figure } from '@/components/lesson'

const PARTS = [
  {
    name: 'Training set',
    share: 60,
    days: 24,
    color: 'var(--viz-data)',
    role: 'The model learns its knobs from these days.',
    analogy: 'Homework',
  },
  {
    name: 'Validation set',
    share: 20,
    days: 8,
    color: 'var(--viz-model)',
    role: 'You compare models and settings on these days, and pick one.',
    analogy: 'Practice exam',
  },
  {
    name: 'Test set',
    share: 20,
    days: 8,
    color: 'var(--viz-highlight)',
    role: 'Used once, at the very end, for the final honest grade.',
    analogy: 'Final exam',
  },
]

export default function ThreeWaySplitDiagram() {
  return (
    <Figure
      title="One notebook, three jobs"
      legend={PARTS.map((part) => ({ label: part.name, color: part.color, shape: 'square' as const }))}
      caption="A common split of the 40-day notebook: 60% / 20% / 20%."
    >
      <div className="space-y-4">
        <div
          className="flex h-10 overflow-hidden rounded-lg"
          role="img"
          aria-label="Bar split into 60 percent training, 20 percent validation, 20 percent test"
        >
          {PARTS.map((part) => (
            <div
              key={part.name}
              className="flex items-center justify-center border-r-2 border-card text-xs font-semibold text-foreground last:border-r-0"
              style={{ width: `${part.share}%`, background: `color-mix(in oklch, ${part.color} 45%, transparent)` }}
            >
              {part.share}%
            </div>
          ))}
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {PARTS.map((part) => (
            <div key={part.name} className="rounded-lg border p-3" style={{ borderLeftWidth: 4, borderLeftColor: part.color }}>
              <p className="text-sm font-semibold">
                {part.name} <span className="font-normal text-muted-foreground">· {part.days} days</span>
              </p>
              <p className="text-xs font-medium text-muted-foreground">{part.analogy}</p>
              <p className="mt-1 text-sm/relaxed text-foreground/85">{part.role}</p>
            </div>
          ))}
        </div>
      </div>
    </Figure>
  )
}
