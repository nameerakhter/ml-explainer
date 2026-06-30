import { ExplainerDiagram } from '@/components/ml-explainer';

export default function MarginStreetDiagram() {
  return (
    <ExplainerDiagram
      title="The margin is a street between classes"
      caption="The SVM puts the decision boundary in the middle and makes the street as wide as possible"
    >
      <svg
        viewBox="0 0 520 200"
        className="mx-auto h-auto w-full max-w-2xl"
        role="img"
        aria-label="SVM margin as a street between two classes"
      >
        <rect
          x={40}
          y={50}
          width={180}
          height={100}
          rx={8}
          fill="var(--ml-class-0)"
          opacity={0.1}
          stroke="var(--ml-class-0)"
          strokeWidth={1.5}
        />
        <rect
          x={300}
          y={50}
          width={180}
          height={100}
          rx={8}
          fill="var(--ml-class-1)"
          opacity={0.1}
          stroke="var(--ml-class-1)"
          strokeWidth={1.5}
        />
        <rect
          x={218}
          y={40}
          width={84}
          height={120}
          fill="var(--ml-margin)"
          opacity={0.2}
        />
        <line
          x1={220}
          x2={220}
          y1={35}
          y2={165}
          stroke="var(--ml-margin)"
          strokeWidth={2}
          strokeDasharray="6 4"
        />
        <line
          x1={260}
          x2={260}
          y1={35}
          y2={165}
          stroke="var(--ml-decision-boundary)"
          strokeWidth={3}
        />
        <line
          x1={300}
          x2={300}
          y1={35}
          y2={165}
          stroke="var(--ml-margin)"
          strokeWidth={2}
          strokeDasharray="6 4"
        />
        <text x={130} y={108} textAnchor="middle" className="fill-ml-class-0 text-[12px] font-semibold">
          Healthy
        </text>
        <text x={390} y={108} textAnchor="middle" className="fill-ml-class-1 text-[12px] font-semibold">
          Diseased
        </text>
        <text x={260} y={28} textAnchor="middle" className="fill-ml-decision-boundary text-[11px] font-semibold">
          Decision boundary
        </text>
        <text x={260} y={185} textAnchor="middle" className="fill-muted-foreground text-[10px]">
          Wider street → model is less sensitive to small measurement noise
        </text>
        <path
          d="M 230 145 L 240 145 L 235 135 Z"
          fill="var(--ml-axis)"
          transform="rotate(90, 235, 140)"
        />
        <text x={248} y={148} className="fill-muted-foreground text-[10px]">
          margin width
        </text>
      </svg>
    </ExplainerDiagram>
  )
}
