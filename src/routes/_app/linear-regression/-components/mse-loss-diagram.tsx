import { ExplainerDiagram } from '@/components/ml-explainer/explainer-diagram'

export default function MseLossDiagram() {
  return (
    <ExplainerDiagram
      title="MSE = average squared miss"
      caption="Large errors count extra because squaring punishes outliers harder than small misses"
    >
      <svg
        viewBox="0 0 480 160"
        className="mx-auto h-auto w-full max-w-xl"
        role="img"
        aria-label="Comparison of small and large prediction errors squared"
      >
        <rect
          x={40}
          y={30}
          width={80}
          height={80}
          rx={6}
          fill="var(--ml-class-0)"
          opacity={0.2}
          stroke="var(--ml-class-0)"
        />
        <text
          x={80}
          y={78}
          textAnchor="middle"
          className="fill-foreground text-sm font-semibold"
        >
          error = 2
        </text>
        <text
          x={80}
          y={95}
          textAnchor="middle"
          className="fill-muted-foreground text-[10px]"
        >
          squared = 4
        </text>
        <text
          x={80}
          y={130}
          textAnchor="middle"
          className="fill-muted-foreground text-[11px]"
        >
          Small miss
        </text>

        <rect
          x={200}
          y={30}
          width={160}
          height={160}
          rx={6}
          fill="var(--ml-residual)"
          opacity={0.15}
          stroke="var(--ml-residual)"
        />
        <text
          x={280}
          y={110}
          textAnchor="middle"
          className="fill-foreground text-sm font-semibold"
        >
          error = 8
        </text>
        <text
          x={280}
          y={127}
          textAnchor="middle"
          className="fill-muted-foreground text-[10px]"
        >
          squared = 64
        </text>
        <text
          x={280}
          y={155}
          textAnchor="middle"
          className="fill-muted-foreground text-[11px]"
        >
          Big miss (16× the penalty)
        </text>

        <text
          x={400}
          y={80}
          textAnchor="middle"
          className="fill-muted-foreground text-[11px]"
        >
          Squaring makes the model care deeply about homes it prices very wrong
        </text>
      </svg>
    </ExplainerDiagram>
  )
}
