import { ExplainerDiagram } from '@/components/ml-explainer/explainer-diagram'

const BOX_W = 108
const BOX_H = 52
const ARROW = 28

export default function ClassificationPipelineDiagram() {
  const steps = [
    { x: 0, label: 'Incoming email', sub: 'raw message' },
    { x: BOX_W + ARROW, label: 'Features', sub: 'length, links…' },
    { x: 2 * (BOX_W + ARROW), label: 'Score z', sub: 'w·x + b' },
    { x: 3 * (BOX_W + ARROW), label: 'Sigmoid σ', sub: '0 → 1' },
    { x: 4 * (BOX_W + ARROW), label: 'Probability', sub: '73% spam' },
    { x: 5 * (BOX_W + ARROW), label: 'Decision', sub: 'Spam / Inbox' },
  ]

  const width = steps[steps.length - 1].x + BOX_W + 8
  const height = BOX_H + 48

  return (
    <ExplainerDiagram
      title="How Gmail-style spam filtering works"
      caption="Logistic regression turns measurable email traits into a probability, then picks a label"
    >
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="mx-auto h-auto w-full max-w-3xl"
        role="img"
        aria-label="Pipeline from email features to spam classification"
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
                  ? 'var(--ml-class-1)'
                  : index >= 3
                    ? 'var(--ml-sigmoid)'
                    : 'var(--border)'
              }
              strokeWidth={index >= 3 ? 2 : 1.5}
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
              <>
                <line
                  x1={BOX_W + 4}
                  y1={BOX_H / 2}
                  x2={BOX_W + ARROW - 4}
                  y2={BOX_H / 2}
                  stroke="var(--ml-axis)"
                  strokeWidth={1.5}
                  markerEnd="url(#pipeline-arrow)"
                />
              </>
            ) : null}
          </g>
        ))}
        <defs>
          <marker
            id="pipeline-arrow"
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
          The model learns w and b from past emails labeled spam or not spam
        </text>
      </svg>
    </ExplainerDiagram>
  )
}
