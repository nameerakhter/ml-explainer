import { ExplainerDiagram } from '@/components/ml-explainer/explainer-diagram'

export default function ThresholdDiagram() {
  return (
    <ExplainerDiagram
      title="Drawing the line at 50%"
      caption="The decision boundary is where the model is exactly unsure — like a coin flip"
    >
      <svg
        viewBox="0 0 520 140"
        className="mx-auto h-auto w-full max-w-2xl"
        role="img"
        aria-label="Classification threshold at 50 percent probability"
      >
        <rect
          x={40}
          y={40}
          width={200}
          height={56}
          rx={8}
          fill="var(--ml-class-0)"
          opacity={0.12}
          stroke="var(--ml-class-0)"
          strokeWidth={1.5}
        />
        <rect
          x={280}
          y={40}
          width={200}
          height={56}
          rx={8}
          fill="var(--ml-class-1)"
          opacity={0.12}
          stroke="var(--ml-class-1)"
          strokeWidth={1.5}
        />
        <line
          x1={260}
          x2={260}
          y1={28}
          y2={108}
          stroke="var(--ml-decision-boundary)"
          strokeWidth={2.5}
          strokeDasharray="6 4"
        />
        <text
          x={260}
          y={22}
          textAnchor="middle"
          className="fill-ml-decision-boundary text-[11px] font-semibold"
        >
          50% threshold
        </text>
        <text
          x={140}
          y={62}
          textAnchor="middle"
          className="fill-ml-class-0 text-[12px] font-semibold"
        >
          P &lt; 0.5
        </text>
        <text
          x={140}
          y={80}
          textAnchor="middle"
          className="fill-muted-foreground text-[11px]"
        >
          → Inbox (not spam)
        </text>
        <text
          x={380}
          y={62}
          textAnchor="middle"
          className="fill-ml-class-1 text-[12px] font-semibold"
        >
          P ≥ 0.5
        </text>
        <text
          x={380}
          y={80}
          textAnchor="middle"
          className="fill-muted-foreground text-[11px]"
        >
          → Spam folder
        </text>
        <text
          x={260}
          y={128}
          textAnchor="middle"
          className="fill-muted-foreground text-[10px]"
        >
          Products often tune this cutoff — e.g. banks use a lower threshold to catch more fraud
        </text>
      </svg>
    </ExplainerDiagram>
  )
}
