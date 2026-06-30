import { ExplainerDiagram } from '@/components/ml-explainer'

const USE_CASES = [
  {
    name: 'Plant disease apps',
    color: 'var(--ml-decision-boundary)',
    good: true,
    text: 'Classify leaf photos (healthy vs diseased) from color and texture features — works well with hundreds of examples, not millions.',
  },
  {
    name: 'Text categorization',
    color: 'var(--ml-sigmoid)',
    good: true,
    text: 'Sort news articles into Sports vs Tech using word counts. SVMs handle high-dimensional sparse text features efficiently.',
  },
  {
    name: 'Face detection',
    color: 'var(--ml-class-0)',
    good: true,
    text: 'Separate face vs non-face regions in image patches. Kernel SVMs handle the non-linear boundaries in pixel space.',
  },
  {
    name: 'Probability scores',
    color: 'var(--ml-class-1)',
    good: false,
    text: 'SVMs output a side of the line, not a calibrated %. Use logistic regression if you need &quot;87% chance of default.&quot;',
  },
  {
    name: 'Huge datasets',
    color: 'var(--ml-loss)',
    good: false,
    text: 'Training scales poorly past ~100k examples. Modern deep learning or linear models are usually faster at web scale.',
  },
  {
    name: 'Feature explanations',
    color: 'var(--ml-margin)',
    good: false,
    text: 'Hard to say &quot;this feature added +0.3 to the score&quot; the way logistic regression coefficients allow.',
  },
]

export default function SvmUseCasesExplainer() {
  return (
    <ExplainerDiagram
      title="Where SVMs earn their keep"
      caption="Match the tool to the job — no algorithm wins every problem"
    >
      <div className="grid gap-3 sm:grid-cols-2">
        {USE_CASES.map((item) => (
          <div
            key={item.name}
            className="border-border rounded-lg border p-4"
            style={{ borderLeftWidth: 3, borderLeftColor: item.color }}
          >
            <p className="text-foreground text-sm font-semibold">
              {item.good ? '✓ ' : '✗ '}
              {item.name}
            </p>
            <p className="text-foreground/85 mt-2 text-sm/relaxed">{item.text}</p>
          </div>
        ))}
      </div>
    </ExplainerDiagram>
  )
}
