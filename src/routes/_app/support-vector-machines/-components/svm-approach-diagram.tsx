import { ExplainerDiagram } from '@/components/ml-explainer/explainer-diagram'

export default function SvmApproachDiagram() {
  return (
    <ExplainerDiagram
      title="Two ways to draw the same line"
      caption="Logistic regression fits probabilities. An SVM maximizes the empty gap between classes."
    >
      <div className="grid gap-6 md:grid-cols-2">
        <div className="border-border rounded-lg border p-4">
          <p className="text-foreground mb-3 text-sm font-semibold">
            Logistic regression
          </p>
          <svg viewBox="0 0 220 120" className="mx-auto h-auto w-full" role="img" aria-label="Logistic regression fits an S-curve to probabilities">
            <line x1={20} x2={200} y1={100} y2={100} stroke="var(--ml-axis)" />
            <path
              d="M 20 95 Q 80 95, 110 60 T 200 15"
              fill="none"
              stroke="var(--ml-sigmoid)"
              strokeWidth={2.5}
            />
            <circle cx={60} cy={88} r={5} fill="var(--ml-class-0)" />
            <circle cx={90} cy={75} r={5} fill="var(--ml-class-0)" />
            <circle cx={150} cy={35} r={5} fill="var(--ml-class-1)" />
            <circle cx={180} cy={22} r={5} fill="var(--ml-class-1)" />
            <text x={110} y={115} textAnchor="middle" className="fill-muted-foreground text-[9px]">
              Asks: what probability?
            </text>
          </svg>
        </div>

        <div className="border-border rounded-lg border p-4">
          <p className="text-foreground mb-3 text-sm font-semibold">
            Support Vector Machine
          </p>
          <svg viewBox="0 0 220 120" className="mx-auto h-auto w-full" role="img" aria-label="SVM maximizes margin between classes">
            <line x1={20} x2={200} y1={35} y2={85} stroke="var(--ml-margin)" strokeDasharray="5 4" opacity={0.6} />
            <line x1={20} x2={200} y1={60} y2={110} stroke="var(--ml-decision-boundary)" strokeWidth={2.5} />
            <line x1={20} x2={200} y1={85} y2={135} stroke="var(--ml-margin)" strokeDasharray="5 4" opacity={0.6} />
            <circle cx={55} cy={95} r={5} fill="var(--ml-class-0)" />
            <circle cx={75} cy={105} r={5} fill="var(--ml-class-0)" />
            <circle cx={70} cy={78} r={7} fill="var(--ml-class-0)" stroke="var(--ml-support-vector)" strokeWidth={2.5} />
            <circle cx={155} cy={48} r={5} fill="var(--ml-class-1)" />
            <circle cx={175} cy={38} r={5} fill="var(--ml-class-1)" />
            <circle cx={150} cy={62} r={7} fill="var(--ml-class-1)" stroke="var(--ml-support-vector)" strokeWidth={2.5} />
            <text x={110} y={8} textAnchor="middle" className="fill-muted-foreground text-[9px]">
              Asks: how wide is the gap?
            </text>
          </svg>
        </div>
      </div>
    </ExplainerDiagram>
  )
}
