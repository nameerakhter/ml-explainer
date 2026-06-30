import { ExplainerDiagram } from '@/components/ml-explainer'

export default function SoftMarginDialDiagram() {
  return (
    <ExplainerDiagram
      title="C is a strictness dial"
      caption="High C = zero tolerance for mistakes. Low C = allow some overlap for a wider, simpler boundary."
    >
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-3 text-center">
          <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
            Low C — lenient
          </p>
          <svg viewBox="0 0 200 100" className="mx-auto h-auto w-full max-w-[200px]" role="img" aria-label="Low C allows wider margin with some violations">
            <line x1={20} x2={180} y1={30} y2={70} stroke="var(--ml-margin)" strokeDasharray="5 4" opacity={0.5} />
            <line x1={20} x2={180} y1={50} y2={90} stroke="var(--ml-decision-boundary)" strokeWidth={2} />
            <line x1={20} x2={180} y1={70} y2={110} stroke="var(--ml-margin)" strokeDasharray="5 4" opacity={0.5} />
            <circle cx={70} cy={72} r={6} fill="var(--ml-class-0)" stroke="#000" strokeWidth={1.5} opacity={0.6} />
            <circle cx={130} cy={58} r={6} fill="var(--ml-class-1)" stroke="#000" strokeWidth={1.5} opacity={0.6} />
          </svg>
          <p className="text-foreground/85 text-sm">
            Wider margin, a few mislabeled points tolerated — better when data is noisy.
          </p>
        </div>

        <div className="space-y-3 text-center">
          <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
            High C — strict
          </p>
          <svg viewBox="0 0 200 100" className="mx-auto h-auto w-full max-w-[200px]" role="img" aria-label="High C forces narrow margin with fewer violations">
            <line x1={20} x2={180} y1={42} y2={58} stroke="var(--ml-margin)" strokeDasharray="5 4" opacity={0.5} />
            <line x1={20} x2={180} y1={50} y2={66} stroke="var(--ml-decision-boundary)" strokeWidth={2} />
            <line x1={20} x2={180} y1={58} y2={74} stroke="var(--ml-margin)" strokeDasharray="5 4" opacity={0.5} />
            <circle cx={55} cy={62} r={5} fill="var(--ml-class-0)" />
            <circle cx={145} cy={54} r={5} fill="var(--ml-class-1)" />
          </svg>
          <p className="text-foreground/85 text-sm">
            Tight margin, almost every point must be correct — risks overfitting outliers.
          </p>
        </div>
      </div>
    </ExplainerDiagram>
  )
}
