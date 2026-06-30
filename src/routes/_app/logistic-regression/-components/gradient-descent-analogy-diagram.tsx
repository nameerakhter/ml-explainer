import { ExplainerDiagram } from '@/components/ml-explainer'

export default function GradientDescentAnalogyDiagram() {
  return (
    <ExplainerDiagram
      title="Learning = walking downhill"
      caption="The model cannot solve for w and b in one step, so it takes small steps toward lower loss"
    >
      <svg
        viewBox="0 0 480 180"
        className="mx-auto h-auto w-full max-w-xl"
        role="img"
        aria-label="Gradient descent analogy of walking downhill to find minimum loss"
      >
        <path
          d="M 40 40 Q 160 160, 280 80 T 440 120"
          fill="none"
          stroke="var(--ml-loss)"
          strokeWidth={2.5}
          opacity={0.5}
        />
        <path
          d="M 40 40 Q 160 160, 280 80 T 440 120"
          fill="url(#loss-gradient)"
          opacity={0.15}
        />
        <circle cx={120} cy={118} r={7} fill="var(--ml-class-0)" />
        <text x={120} y={140} textAnchor="middle" className="fill-muted-foreground text-[10px]">
          Start (bad w, b)
        </text>
        <circle cx={195} cy={108} r={6} fill="var(--ml-sigmoid)" opacity={0.7} />
        <circle cx={248} cy={92} r={6} fill="var(--ml-sigmoid)" opacity={0.85} />
        <circle cx={278} cy={82} r={7} fill="var(--ml-decision-boundary)" />
        <text x={278} y={68} textAnchor="middle" className="fill-ml-decision-boundary text-[10px] font-semibold">
          Best fit
        </text>
        <line
          x1={120}
          y1={118}
          x2={195}
          y2={108}
          stroke="var(--ml-axis)"
          strokeWidth={1.5}
          markerEnd="url(#gd-arrow)"
        />
        <line
          x1={195}
          y1={108}
          x2={248}
          y2={92}
          stroke="var(--ml-axis)"
          strokeWidth={1.5}
          markerEnd="url(#gd-arrow)"
        />
        <line
          x1={248}
          y1={92}
          x2={278}
          y2={82}
          stroke="var(--ml-axis)"
          strokeWidth={1.5}
          markerEnd="url(#gd-arrow)"
        />
        <text x={240} y={168} textAnchor="middle" className="fill-muted-foreground text-[11px]">
          Each step uses the slope (gradient) to move toward lower log loss
        </text>
        <defs>
          <linearGradient id="loss-gradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--ml-loss)" />
            <stop offset="100%" stopColor="transparent" />
          </linearGradient>
          <marker
            id="gd-arrow"
            markerWidth="8"
            markerHeight="8"
            refX="6"
            refY="3"
            orient="auto"
          >
            <path d="M0,0 L0,6 L6,3 z" fill="var(--ml-axis)" />
          </marker>
        </defs>
      </svg>
    </ExplainerDiagram>
  )
}
