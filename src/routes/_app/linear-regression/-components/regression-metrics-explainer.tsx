import { ExplainerDiagram } from '@/components/ml-explainer/explainer-diagram'

const METRICS = [
  {
    name: 'R² (R-squared)',
    color: 'var(--ml-regression-line)',
    question: 'How much of the price spread does the line explain?',
    example:
      'R² = 0.92 means 92% of price variation is captured by home size. An R² of 1.0 is a perfect fit; 0 means the line is no better than guessing the average.',
  },
  {
    name: 'RMSE',
    color: 'var(--ml-residual)',
    question: 'Typical prediction error in the same units as y',
    example:
      'RMSE = $42k means predictions are off by about $42k on average (with extra penalty for big misses). Lower is better.',
  },
  {
    name: 'MAE',
    color: 'var(--ml-class-0)',
    question: 'Average absolute miss — treats all errors equally',
    example:
      'MAE = $35k means the typical home is priced within $35k of reality. Less sensitive to outliers than RMSE.',
  },
  {
    name: 'Residual plot',
    color: 'var(--ml-loss)',
    question: 'Are errors random, or is there a pattern left over?',
    example:
      'Dots scattered randomly → good. A curve or funnel shape → the line is missing something (non-linearity, missing features).',
  },
]

export default function RegressionMetricsExplainer() {
  return (
    <ExplainerDiagram
      title="Four ways to grade a regressor"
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
