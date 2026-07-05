import { ExplainerDiagram } from '@/components/ml-explainer'
import { MathFormula } from '@/components/ml-explainer/math'

export default function NormalEquationDiagram() {
  return (
    <ExplainerDiagram
      title="Two ways to find the best line"
      caption="Unlike logistic regression, simple linear regression has a closed-form shortcut"
    >
      <div className="grid gap-4 md:grid-cols-2">
        <div
          className="border-border rounded-lg border p-4"
          style={{ borderLeftWidth: 3, borderLeftColor: 'var(--ml-regression-line)' }}
        >
          <p className="text-foreground text-sm font-semibold">Normal equation</p>
          <p className="text-muted-foreground mt-1 text-xs font-medium">
            Solve in one shot — no iterations
          </p>
          <div className="mt-3">
            <MathFormula block>
              {'w^* = \\frac{\\sum (x_i - \\bar{x})(y_i - \\bar{y})}{\\sum (x_i - \\bar{x})^2}, \\quad b^* = \\bar{y} - w^* \\bar{x}'}
            </MathFormula>
          </div>
          <p className="text-foreground/85 mt-3 text-sm/relaxed">
            Fast and exact for small problems. Libraries like NumPy call this
            under the hood when you use <code className="text-xs">lstsq</code>.
          </p>
        </div>

        <div
          className="border-border rounded-lg border p-4"
          style={{ borderLeftWidth: 3, borderLeftColor: 'var(--ml-loss)' }}
        >
          <p className="text-foreground text-sm font-semibold">Gradient descent</p>
          <p className="text-muted-foreground mt-1 text-xs font-medium">
            Iterate toward lower MSE — scales to huge data
          </p>
          <div className="mt-3">
            <MathFormula block>
              {'w \\leftarrow w - \\eta \\cdot \\frac{1}{n} \\sum_{i=1}^{n} (\\hat{y}_i - y_i) \\, x_i'}
            </MathFormula>
          </div>
          <p className="text-foreground/85 mt-3 text-sm/relaxed">
            Same idea as logistic regression, but the loss is MSE instead of log
            loss. Essential when you have millions of rows or many features.
          </p>
        </div>
      </div>
    </ExplainerDiagram>
  )
}
