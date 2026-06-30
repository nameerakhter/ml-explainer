import { ExplainerDiagram } from '@/components/ml-explainer'

export default function SupportVectorFenceDiagram() {
  return (
    <ExplainerDiagram
      title="Support vectors are the fence posts"
      caption="Only the closest points on each side pin the boundary — everyone else is just background noise"
    >
      <svg
        viewBox="0 0 480 160"
        className="mx-auto h-auto w-full max-w-xl"
        role="img"
        aria-label="Support vectors as fence posts holding the decision boundary"
      >
        <line
          x1={40}
          x2={440}
          y1={80}
          y2={80}
          stroke="var(--ml-decision-boundary)"
          strokeWidth={3}
        />
        <line
          x1={120}
          x2={120}
          y1={50}
          y2={110}
          stroke="var(--ml-support-vector)"
          strokeWidth={4}
        />
        <line
          x1={360}
          x2={360}
          y1={50}
          y2={110}
          stroke="var(--ml-support-vector)"
          strokeWidth={4}
        />
        <circle cx={80} cy={100} r={6} fill="var(--ml-class-0)" opacity={0.5} />
        <circle cx={100} cy={105} r={6} fill="var(--ml-class-0)" opacity={0.5} />
        <circle cx={120} cy={108} r={8} fill="var(--ml-class-0)" stroke="var(--ml-support-vector)" strokeWidth={2.5} />
        <circle cx={200} cy={95} r={6} fill="var(--ml-class-0)" opacity={0.4} />
        <circle cx={280} cy={70} r={6} fill="var(--ml-class-1)" opacity={0.4} />
        <circle cx={340} cy={55} r={6} fill="var(--ml-class-1)" opacity={0.5} />
        <circle cx={360} cy={52} r={8} fill="var(--ml-class-1)" stroke="var(--ml-support-vector)" strokeWidth={2.5} />
        <circle cx={400} cy={48} r={6} fill="var(--ml-class-1)" opacity={0.5} />
        <text x={120} y={130} textAnchor="middle" className="fill-ml-support-vector text-[10px] font-semibold">
          Support vector
        </text>
        <text x={360} y={130} textAnchor="middle" className="fill-ml-support-vector text-[10px] font-semibold">
          Support vector
        </text>
        <text x={240} y={155} textAnchor="middle" className="fill-muted-foreground text-[10px]">
          Move a far-away point → fence stays. Move a support vector → fence shifts.
        </text>
      </svg>
    </ExplainerDiagram>
  )
}
