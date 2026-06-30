import { ExplainerDiagram } from '@/components/ml-explainer'

export default function HingeLossIntuitionDiagram() {
  return (
    <ExplainerDiagram
      title="Hinge loss: a safe zone, then a penalty"
      caption="Correctly classified points far from the boundary cost nothing — unlike log loss, which nudges every point forever"
    >
      <div className="grid gap-6 md:grid-cols-2">
        <div className="border-border rounded-lg border p-4">
          <p className="text-foreground mb-2 text-sm font-semibold">Hinge loss</p>
          <svg viewBox="0 0 200 120" className="mx-auto h-auto w-full" role="img" aria-label="Hinge loss is zero then linear">
            <line x1={20} x2={180} y1={100} y2={100} stroke="var(--ml-axis)" />
            <line x1={20} x2={20} y1={20} y2={100} stroke="var(--ml-axis)" />
            <line x1={120} x2={120} y1={20} y2={100} stroke="var(--ml-margin)" strokeDasharray="4 3" />
            <path d="M 20 55 L 120 55 L 180 100" fill="none" stroke="var(--ml-loss)" strokeWidth={2.5} />
            <text x={70} y={48} textAnchor="middle" className="fill-muted-foreground text-[9px]">
              safe zone (loss = 0)
            </text>
            <text x={155} y={80} className="fill-muted-foreground text-[9px]">
              penalty
            </text>
          </svg>
        </div>

        <div className="border-border rounded-lg border p-4">
          <p className="text-foreground mb-2 text-sm font-semibold">Log loss (for comparison)</p>
          <svg viewBox="0 0 200 120" className="mx-auto h-auto w-full" role="img" aria-label="Log loss never reaches zero">
            <line x1={20} x2={180} y1={100} y2={100} stroke="var(--ml-axis)" />
            <line x1={20} x2={20} y1={20} y2={100} stroke="var(--ml-axis)" />
            <path d="M 20 95 Q 100 60, 180 20" fill="none" stroke="var(--ml-sigmoid)" strokeWidth={2.5} />
            <text x={100} y={115} textAnchor="middle" className="fill-muted-foreground text-[9px]">
              always pulling, never fully zero
            </text>
          </svg>
        </div>
      </div>
    </ExplainerDiagram>
  )
}
