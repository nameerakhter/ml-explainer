import { ExplainerDiagram } from '@/components/ml-explainer/explainer-diagram'

const BOX_W = 108
const BOX_H = 52
const ARROW = 28

export default function RegressionPipelineDiagram() {
  const steps = [
    { x: 0, label: 'Home listing', sub: 'raw property' },
    { x: BOX_W + ARROW, label: 'Features', sub: 'size, beds…' },
    { x: 2 * (BOX_W + ARROW), label: 'Score z', sub: 'w·x + b' },
    { x: 3 * (BOX_W + ARROW), label: 'Prediction', sub: 'ŷ = $385k' },
    { x: 4 * (BOX_W + ARROW), label: 'Compare', sub: 'vs. actual' },
  ]

  const width = steps[steps.length - 1].x + BOX_W + 8
  const height = BOX_H + 48

  return (
    <ExplainerDiagram
      title="How Zillow-style price estimates work"
      caption="Linear regression turns measurable home traits into a dollar prediction — no sigmoid, no yes/no label"
    >
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="mx-auto h-auto w-full max-w-3xl"
        role="img"
        aria-label="Pipeline from home features to price prediction"
      >
        {steps.map((step, index) => (
          <g key={step.label} transform={`translate(${step.x}, 16)`}>
            <rect
              width={BOX_W}
              height={BOX_H}
              rx={8}
              fill="var(--card)"
              stroke={
                index === steps.length - 1
                  ? 'var(--ml-regression-line)'
                  : index >= 2
                    ? 'var(--ml-sigmoid)'
                    : 'var(--border)'
              }
              strokeWidth={index >= 2 ? 2 : 1.5}
            />
            <text
              x={BOX_W / 2}
              y={22}
              textAnchor="middle"
              className="fill-foreground text-[11px] font-semibold"
            >
              {step.label}
            </text>
            <text
              x={BOX_W / 2}
              y={38}
              textAnchor="middle"
              className="fill-muted-foreground text-[10px]"
            >
              {step.sub}
            </text>
            {index < steps.length - 1 ? (
              <line
                x1={BOX_W + 4}
                y1={BOX_H / 2}
                x2={BOX_W + ARROW - 4}
                y2={BOX_H / 2}
                stroke="var(--ml-axis)"
                strokeWidth={1.5}
                markerEnd="url(#regression-pipeline-arrow)"
              />
            ) : null}
          </g>
        ))}
        <defs>
          <marker
            id="regression-pipeline-arrow"
            markerWidth="8"
            markerHeight="8"
            refX="6"
            refY="3"
            orient="auto"
          >
            <path d="M0,0 L0,6 L6,3 z" fill="var(--ml-axis)" />
          </marker>
        </defs>
        <text
          x={width / 2}
          y={height - 4}
          textAnchor="middle"
          className="fill-muted-foreground text-[10px]"
        >
          The model learns w and b from past homes with known sale prices
        </text>
      </svg>
    </ExplainerDiagram>
  )
}
