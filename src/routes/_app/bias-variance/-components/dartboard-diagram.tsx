import { ExplainerDiagram } from '@/components/ml-explainer'
import { gaussian, seededRandom } from '@/lib/ml/evaluation'

const BOARDS = [
  { title: 'Low bias, low variance', text: 'Tight group on the bullseye. The goal.', offset: 0, spread: 6, seed: 1 },
  { title: 'High bias, low variance', text: 'Tight group, wrong place. Consistent but wrong.', offset: 26, spread: 6, seed: 2 },
  { title: 'Low bias, high variance', text: 'Centered on average, but every throw is far off.', offset: 0, spread: 20, seed: 3 },
  { title: 'High bias, high variance', text: 'Off-center and scattered. The worst case.', offset: 26, spread: 20, seed: 4 },
]

function Board({ offset, spread, seed }: { offset: number; spread: number; seed: number }) {
  const rng = seededRandom(seed)
  const throws = Array.from({ length: 10 }, () => ({
    x: 60 + offset * 0.7 + spread * gaussian(rng),
    y: 60 - offset * 0.7 + spread * gaussian(rng),
  }))
  return (
    <svg viewBox="0 0 120 120" className="mx-auto h-auto w-full max-w-36" aria-hidden>
      {[54, 40, 26, 12].map((r, i) => (
        <circle key={r} cx={60} cy={60} r={r} fill={i % 2 === 0 ? 'var(--muted)' : 'var(--card)'} stroke="var(--ml-grid)" />
      ))}
      <circle cx={60} cy={60} r={4} fill="var(--ml-axis)" />
      {throws.map((t, i) => (
        <path
          key={i}
          d={`M${t.x - 4} ${t.y - 4} L${t.x + 4} ${t.y + 4} M${t.x + 4} ${t.y - 4} L${t.x - 4} ${t.y + 4}`}
          stroke="var(--ml-class-1)"
          strokeWidth={2.2}
          strokeLinecap="round"
        />
      ))}
    </svg>
  )
}

export default function DartboardDiagram() {
  return (
    <ExplainerDiagram
      title="Four dart players"
      caption="The bullseye is the true answer. Each × is one throw, like one model trained on one dataset."
    >
      <div className="grid grid-cols-2 gap-4">
        {BOARDS.map((board) => (
          <figure key={board.title} className="space-y-2 text-center">
            <Board offset={board.offset} spread={board.spread} seed={board.seed} />
            <figcaption>
              <p className="text-foreground text-sm font-semibold">{board.title}</p>
              <p className="text-muted-foreground text-xs/relaxed">{board.text}</p>
            </figcaption>
          </figure>
        ))}
      </div>
    </ExplainerDiagram>
  )
}
