import { ExplainerDiagram } from '@/components/ml-explainer/explainer-diagram'

export default function ResidualsDiagram() {
  const points = [
    { x: 60, y: 130 },
    { x: 110, y: 115 },
    { x: 160, y: 100 },
    { x: 210, y: 88 },
    { x: 260, y: 72 },
    { x: 310, y: 58 },
    { x: 360, y: 48 },
  ]

  const lineY = (x: number) => 145 - 0.28 * x

  return (
    <ExplainerDiagram
      title="Residuals = vertical gaps"
      caption="Each dashed line is a residual — the distance from a real price to the line's prediction"
    >
      <svg
        viewBox="0 0 420 180"
        className="mx-auto h-auto w-full max-w-xl"
        role="img"
        aria-label="Scatter plot showing residuals as vertical lines from points to regression line"
      >
        <line
          x1={40}
          y1={lineY(40)}
          x2={380}
          y2={lineY(380)}
          stroke="var(--ml-regression-line)"
          strokeWidth={2.5}
        />
        {points.map((point, index) => {
          const predictedY = lineY(point.x)
          return (
            <g key={index}>
              <line
                x1={point.x}
                y1={point.y}
                x2={point.x}
                y2={predictedY}
                stroke="var(--ml-residual)"
                strokeWidth={2}
                strokeDasharray="4 3"
              />
              <circle
                cx={point.x}
                cy={point.y}
                r={6}
                fill="var(--ml-class-0)"
                opacity={0.9}
              />
            </g>
          )
        })}
        <line
          x1={30}
          x2={390}
          y1={155}
          y2={155}
          stroke="var(--ml-axis)"
        />
        <line
          x1={30}
          x2={30}
          y1={30}
          y2={155}
          stroke="var(--ml-axis)"
        />
        <text
          x={210}
          y={175}
          textAnchor="middle"
          className="fill-muted-foreground text-[10px]"
        >
          Home size →
        </text>
        <text
          x={12}
          y={95}
          textAnchor="middle"
          transform="rotate(-90, 12, 95)"
          className="fill-muted-foreground text-[10px]"
        >
          Price →
        </text>
        <text
          x={280}
          y={lineY(280) - 10}
          className="fill-ml-regression-line text-[10px] font-medium"
        >
          ŷ = wx + b
        </text>
      </svg>
    </ExplainerDiagram>
  )
}
