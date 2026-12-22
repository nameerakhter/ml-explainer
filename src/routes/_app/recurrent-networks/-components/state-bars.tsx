/** A hidden state vector as one signed bar per number, between −1 and +1. */
export function StateBars({ state }: { state: number[] }) {
  return (
    <ul aria-label="Memory numbers" className="flex min-w-0 flex-1 flex-col gap-1">
      {state.map((value, i) => (
        <li key={i} className="flex items-center gap-2">
          <span aria-hidden="true" className="relative h-3 min-w-0 flex-1 rounded-sm bg-muted">
            <span className="absolute inset-y-0 left-1/2 w-px bg-viz-axis" />
            <span
              className="absolute inset-y-0 rounded-sm transition-all"
              style={{
                left: `${value >= 0 ? 50 : 50 + value * 50}%`,
                width: `${Math.abs(value) * 50}%`,
                background: value >= 0 ? 'var(--viz-class-a)' : 'var(--viz-class-b)',
              }}
            />
          </span>
          <span className="tabular w-12 shrink-0 text-right text-xs">{value.toFixed(2)}</span>
        </li>
      ))}
    </ul>
  )
}
