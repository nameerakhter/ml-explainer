import { ExplainerDiagram } from '@/components/ml-explainer'
import { MathFormula } from '@/components/ml-explainer/math'

export default function CoefficientSlopeDiagram() {
  return (
    <ExplainerDiagram
      title="What a coefficient actually tells you"
      caption="If w = 0.85 for home size, each step up in size adds about $85k to the predicted price"
    >
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-3">
          <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
            Smaller home
          </p>
          <div className="bg-muted/50 border-border rounded-lg border p-4">
            <p className="text-foreground text-2xl font-bold">$320k</p>
            <p className="text-muted-foreground mt-1 text-sm">
              Size = 0.5 (normalized)
            </p>
          </div>
          <p className="text-foreground/85 text-sm">
            Baseline prediction before considering extra square footage.
          </p>
        </div>

        <div className="space-y-3">
          <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
            One size step larger (+0.1 on x)
          </p>
          <div className="bg-ml-regression-line/10 border-ml-regression-line rounded-lg border p-4">
            <p className="text-foreground text-2xl font-bold">$328.5k</p>
            <p className="text-muted-foreground mt-1 text-sm">
              Size = 0.6 — adds{' '}
              <MathFormula>{'0.85 \\times 0.1'}</MathFormula> ≈ $8.5k
            </p>
          </div>
          <p className="text-foreground/85 text-sm">
            Weight is the <strong>slope</strong>: how much the prediction moves
            per unit of feature. Bias is the intercept — the prediction when{' '}
            <MathFormula>{'x = 0'}</MathFormula>.
          </p>
        </div>
      </div>
    </ExplainerDiagram>
  )
}
