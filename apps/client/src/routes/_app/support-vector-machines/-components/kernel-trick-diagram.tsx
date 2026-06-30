import { ExplainerDiagram } from '@/components/ml-explainer'

export default function KernelTrickDiagram() {
  return (
    <ExplainerDiagram
      title="When a straight line is not enough"
      caption="The kernel trick finds a curved boundary by measuring similarity — without you hand-engineering new features"
    >
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-2">
          <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
            2D: no line works
          </p>
          <svg viewBox="0 0 200 160" className="mx-auto h-auto w-full" role="img" aria-label="Two concentric clusters cannot be separated by a straight line">
            <circle cx={100} cy={80} r={55} fill="none" stroke="var(--ml-class-0)" strokeWidth={1.5} opacity={0.4} />
            <circle cx={100} cy={80} r={25} fill="none" stroke="var(--ml-class-1)" strokeWidth={1.5} opacity={0.4} />
            <circle cx={70} cy={65} r={5} fill="var(--ml-class-0)" />
            <circle cx={130} cy={95} r={5} fill="var(--ml-class-0)" />
            <circle cx={95} cy={110} r={5} fill="var(--ml-class-0)" />
            <circle cx={100} cy={80} r={5} fill="var(--ml-class-1)" />
            <circle cx={108} cy={72} r={5} fill="var(--ml-class-1)" />
            <circle cx={92} cy={88} r={5} fill="var(--ml-class-1)" />
            <line x1={30} x2={170} y1={140} y2={20} stroke="var(--ml-axis)" strokeDasharray="5 4" opacity={0.5} />
            <text x={100} y={155} textAnchor="middle" className="fill-muted-foreground text-[9px]">
              Every straight cut fails
            </text>
          </svg>
        </div>

        <div className="space-y-2">
          <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
            With RBF kernel: curved boundary
          </p>
          <svg viewBox="0 0 200 160" className="mx-auto h-auto w-full" role="img" aria-label="RBF kernel creates a curved decision boundary">
            <circle cx={100} cy={80} r={55} fill="none" stroke="var(--ml-decision-boundary)" strokeWidth={2.5} strokeDasharray="6 3" />
            <circle cx={70} cy={65} r={5} fill="var(--ml-class-0)" />
            <circle cx={130} cy={95} r={5} fill="var(--ml-class-0)" />
            <circle cx={95} cy={110} r={5} fill="var(--ml-class-0)" />
            <circle cx={100} cy={80} r={5} fill="var(--ml-class-1)" />
            <circle cx={108} cy={72} r={5} fill="var(--ml-class-1)" />
            <circle cx={92} cy={88} r={5} fill="var(--ml-class-1)" />
            <text x={100} y={155} textAnchor="middle" className="fill-muted-foreground text-[9px]">
              Boundary wraps around the inner cluster
            </text>
          </svg>
        </div>
      </div>
      <p className="text-muted-foreground mt-2 text-center text-xs">
        Think of γ (gamma) as &quot;how local is each point&apos;s influence?&quot; — high γ = tight wiggles, low γ = smooth hills
      </p>
    </ExplainerDiagram>
  )
}
