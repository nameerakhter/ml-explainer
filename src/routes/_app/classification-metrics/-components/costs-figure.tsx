import { Figure } from '@/components/lesson'

const CASES = [
  {
    title: 'Spam folder',
    worst: 'A false alarm: an important email is hidden.',
    care: 'Precision',
    text: 'People forgive a little spam in the inbox. They do not forgive a lost job offer.',
  },
  {
    title: 'Disease screening',
    worst: 'A miss: a sick person is sent home.',
    care: 'Recall',
    text: 'A false alarm costs one more test. A miss can cost a life, so catch as many as you can.',
  },
  {
    title: 'Card-fraud alert',
    worst: 'Both hurt: misses cost money, false alarms block real purchases.',
    care: 'A balance',
    text: 'Banks tune the threshold to the cost of each mistake, and watch both numbers.',
  },
]

export default function CostsFigure() {
  return (
    <Figure
      title="Which mistake costs more?"
      caption="The right threshold depends on what each mistake costs. No threshold is correct on its own."
    >
      <div className="grid gap-3 sm:grid-cols-3">
        {CASES.map((item) => (
          <div key={item.title} className="flex flex-col gap-1 rounded-lg border p-3">
            <p className="text-sm font-semibold">{item.title}</p>
            <p className="text-xs font-medium text-muted-foreground">Worst mistake</p>
            <p className="text-sm/relaxed">{item.worst}</p>
            <p className="mt-1 text-xs font-medium text-muted-foreground">Watch</p>
            <p className="text-sm font-semibold text-primary">{item.care}</p>
            <p className="mt-1 text-sm/relaxed text-foreground/85">{item.text}</p>
          </div>
        ))}
      </div>
    </Figure>
  )
}
