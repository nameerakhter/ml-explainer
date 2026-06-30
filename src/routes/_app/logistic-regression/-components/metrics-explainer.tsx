import { ExplainerDiagram } from '@/components/ml-explainer/explainer-diagram'

const METRICS = [
  {
    name: 'Accuracy',
    color: 'var(--ml-sigmoid)',
    question: 'How often is the model right overall?',
    example:
      'Out of 100 emails, 92 labeled correctly → 92% accuracy. Misleading if 99% of mail is not spam.',
  },
  {
    name: 'Precision',
    color: 'var(--ml-class-1)',
    question: 'When it says spam, how often is it actually spam?',
    example:
      'Model flagged 20 emails as spam; 18 truly were → 90% precision. High precision = fewer false alarms in your inbox.',
  },
  {
    name: 'Recall',
    color: 'var(--ml-decision-boundary)',
    question: 'Of all real spam, how much did we catch?',
    example:
      '50 spam emails arrived; model caught 45 → 90% recall. High recall = less spam slipping through.',
  },
  {
    name: 'AUC-ROC',
    color: 'var(--ml-loss)',
    question: 'Can the model rank risky items above safe ones?',
    example:
      'Useful when you care about adjusting the threshold. A score of 0.85 means spam emails tend to get higher probabilities than legit mail.',
  },
]

export default function MetricsExplainer() {
  return (
    <ExplainerDiagram
      title="Four ways to grade a classifier"
      caption="Same model, different questions — pick the metric that matches what you care about"
    >
      <div className="grid gap-3 sm:grid-cols-2">
        {METRICS.map((metric) => (
          <div
            key={metric.name}
            className="border-border rounded-lg border p-4"
            style={{ borderLeftWidth: 3, borderLeftColor: metric.color }}
          >
            <p className="text-foreground text-sm font-semibold">{metric.name}</p>
            <p className="text-muted-foreground mt-1 text-xs font-medium">
              {metric.question}
            </p>
            <p className="text-foreground/85 mt-2 text-sm/relaxed">
              {metric.example}
            </p>
          </div>
        ))}
      </div>
    </ExplainerDiagram>
  )
}
