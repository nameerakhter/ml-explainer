import { ExplainerDiagram } from '@/components/ml-explainer'
import { MathFormula } from '@/components/ml-explainer/math'

export default function OddsRatioDiagram() {
  return (
    <ExplainerDiagram
      title="What a coefficient actually tells you"
      caption="If w = 0.7 for email length, each unit increase roughly doubles the odds of spam"
    >
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-3">
          <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
            Before: shorter email
          </p>
          <div className="flex items-center gap-3">
            <div className="bg-ml-class-0/15 border-ml-class-0 flex size-14  shrink-0 items-center justify-center rounded-full border-2">
              <span className="text-ml-class-0 text-lg font-bold">1</span>
            </div>
            <span className="text-muted-foreground text-2xl font-light">:</span>
            <div className="bg-muted flex size-14  shrink-0 items-center justify-center rounded-full border-2">
              <span className="text-muted-foreground text-lg font-bold">3</span>
            </div>
          </div>
          <p className="text-foreground/85 text-sm">
            Odds of spam are <strong>1 : 3</strong> — for every spam-like email,
            expect about three legit ones at this length.
          </p>
        </div>

        <div className="space-y-3">
          <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
            After: one step longer (+1 on x)
          </p>
          <div className="flex items-center gap-3">
            <div className="bg-ml-class-1/15 border-ml-class-1 flex size-14  shrink-0 items-center justify-center rounded-full border-2">
              <span className="text-ml-class-1 text-lg font-bold">2</span>
            </div>
            <span className="text-muted-foreground text-2xl font-light">:</span>
            <div className="bg-muted flex size-14  shrink-0 items-center justify-center rounded-full border-2">
              <span className="text-muted-foreground text-lg font-bold">3</span>
            </div>
          </div>
          <p className="text-foreground/85 text-sm">
            Odds become <strong>2 : 3</strong> — multiplied by{' '}
            <MathFormula>{'e^{0.7} \\approx 2'}</MathFormula>. Probability
            rises too, but odds are easier to read from the coefficient.
          </p>
        </div>
      </div>
    </ExplainerDiagram>
  )
}
