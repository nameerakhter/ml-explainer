import { ExplainerDiagram } from '@/components/ml-explainer/explainer-diagram'

const WIDTH = 520
const HEIGHT = 200

export default function SigmoidConfidenceDiagram() {
  const curvePoints = Array.from({ length: 41 }, (_, i) => {
    const t = (i / 40) * 12 - 6
    const p = 1 / (1 + Math.exp(-t))
    return { t, p }
  })

  const x = (t: number) => 80 + ((t + 6) / 12) * 340
  const y = (p: number) => 150 - p * 100

  const path = curvePoints
    .map((point, i) => `${i === 0 ? 'M' : 'L'} ${x(point.t)} ${y(point.p)}`)
    .join(' ')

  return (
    <ExplainerDiagram
      title="The sigmoid as a confidence dial"
      caption="Raw scores can be huge or negative — the sigmoid squashes them into a percentage you can act on"
    >
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="mx-auto h-auto w-full max-w-2xl"
        role="img"
        aria-label="Sigmoid maps raw scores to confidence percentages"
      >
        <rect
          x={80}
          y={50}
          width={340}
          height={100}
          rx={6}
          fill="var(--muted)"
          opacity={0.35}
        />
        <text x={90} y={68} className="fill-muted-foreground text-[10px]">
          0% — definitely not spam
        </text>
        <text x={330} y={68} className="fill-muted-foreground text-[10px]">
          100% — definitely spam
        </text>
        <line
          x1={80}
          x2={420}
          y1={150}
          y2={150}
          stroke="var(--ml-axis)"
          strokeWidth={1.5}
        />
        <line
          x1={80}
          x2={80}
          y1={50}
          y2={150}
          stroke="var(--ml-axis)"
          strokeWidth={1.5}
        />
        <line
          x1={80}
          x2={420}
          y1={100}
          y2={100}
          stroke="var(--ml-margin)"
          strokeDasharray="5 4"
        />
        <path
          d={path}
          fill="none"
          stroke="var(--ml-sigmoid)"
          strokeWidth={3}
        />
        <circle cx={x(-2)} cy={y(0.12)} r={5} fill="var(--ml-class-0)" />
        <text
          x={x(-2)}
          y={y(0.12) - 12}
          textAnchor="middle"
          className="fill-ml-class-0 text-[10px] font-medium"
        >
          12%
        </text>
        <circle cx={x(0)} cy={y(0.5)} r={5} fill="var(--ml-decision-boundary)" />
        <text
          x={x(0)}
          y={y(0.5) - 12}
          textAnchor="middle"
          className="fill-ml-decision-boundary text-[10px] font-medium"
        >
          50%
        </text>
        <circle cx={x(3)} cy={y(0.95)} r={5} fill="var(--ml-class-1)" />
        <text
          x={x(3)}
          y={y(0.95) - 12}
          textAnchor="middle"
          className="fill-ml-class-1 text-[10px] font-medium"
        >
          95%
        </text>
        <text
          x={250}
          y={178}
          textAnchor="middle"
          className="fill-muted-foreground text-[11px]"
        >
          Raw score z = w · x + b
        </text>
        <text
          x={36}
          y={105}
          textAnchor="middle"
          transform="rotate(-90, 36, 105)"
          className="fill-muted-foreground text-[11px]"
        >
          Confidence P(spam)
        </text>
      </svg>
    </ExplainerDiagram>
  )
}
