import {
  ACTIONS,
  bestActions,
  bestValue,
  GOAL,
  GRID_SIZE,
  PIT,
  START,
  stateX,
  stateY,
  WALLS,
  type Action,
} from '@/lib/ml/reinforcement'

const CELL = 100
const SIZE = GRID_SIZE * CELL
const CELLS = Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, i) => i)

/** Corners of the triangle for each action, inside a cell at (0, 0). */
const TRIANGLES = ['0,0 100,0 50,50', '100,0 100,100 50,50', '100,100 0,100 50,50', '0,100 0,0 50,50']
const LABEL_AT: [number, number][] = [
  [50, 17],
  [82, 50],
  [50, 83],
  [18, 50],
]
const ARROW_TURN = [0, 90, 180, 270]

export const describeSquare = (state: number) => `row ${stateY(state) + 1}, column ${stateX(state) + 1}`

/** Green for good, red for bad. Small values stay faint but visible. */
const tint = (value: number) => ({
  fill: value >= 0 ? 'var(--success)' : 'var(--destructive)',
  fillOpacity: value === 0 ? 0 : 0.08 + Math.min(1, Math.sqrt(Math.abs(value) / 10)) * 0.5,
})

type GridWorldProps = {
  label: string
  agent: number
  /** Q-table to draw. Without it, the grid is bare. */
  q?: readonly (readonly number[])[]
  /** `value`: one colour and number per square. `actions`: four triangles, one per move. */
  view?: 'value' | 'actions'
  selected?: number
  onSelect?: (state: number) => void
}

export default function GridWorld({ label, agent, q, view = 'value', selected, onSelect }: GridWorldProps) {
  // On the goal or pit, the agent moves to a corner so the label stays readable.
  const atEnd = agent === GOAL || agent === PIT
  const small = atEnd || (view === 'actions' && q !== undefined)

  return (
    <svg
      viewBox={`-2 -2 ${SIZE + 4} ${SIZE + 4}`}
      role={onSelect ? 'group' : 'img'}
      aria-label={label}
      className="mx-auto block w-full max-w-md select-none"
    >
      {CELLS.map((state) => {
        const x = stateX(state) * CELL
        const y = stateY(state) * CELL
        const wall = WALLS.has(state)
        const end = state === GOAL || state === PIT
        const values = q?.[state]
        const known = values?.some((v) => v !== 0) ?? false
        const best = values && known ? bestValue(values) : 0
        return (
          <g key={state} transform={`translate(${x}, ${y})`}>
            <rect width={CELL} height={CELL} className={wall ? 'fill-muted-foreground/60' : 'fill-background'} />
            {end ? (
              <rect
                width={CELL}
                height={CELL}
                fill={state === GOAL ? 'var(--success)' : 'var(--destructive)'}
                fillOpacity={0.3}
              />
            ) : null}
            {!wall && !end && values && view === 'value' ? (
              <rect width={CELL} height={CELL} {...tint(best)} />
            ) : null}
            {!wall && !end && values && view === 'actions'
              ? ACTIONS.map((a) => (
                  <polygon key={a} points={TRIANGLES[a]} {...tint(values[a])} stroke="var(--border)" />
                ))
              : null}
            <rect width={CELL} height={CELL} fill="none" stroke="var(--viz-axis)" strokeOpacity={0.45} />

            {state === START && !(q && view === 'actions') ? (
              <text x={8} y={94} fontSize={17} className="fill-muted-foreground font-semibold">
                start
              </text>
            ) : null}
            {end ? (
              <text x={50} y={46} textAnchor="middle" fontSize={24} className="fill-foreground font-semibold">
                <tspan x={50}>{state === GOAL ? '★ goal' : '✕ pit'}</tspan>
                <tspan x={50} dy={30}>
                  {state === GOAL ? '+10' : '−10'}
                </tspan>
              </text>
            ) : null}

            {!wall && !end && known && values ? (
              <>
                {view === 'value' ? (
                  <text x={50} y={24} textAnchor="middle" fontSize={18} className="fill-foreground tabular">
                    {best.toFixed(2)}
                  </text>
                ) : (
                  ACTIONS.map((a) =>
                    values[a] !== 0 ? (
                      <text
                        key={a}
                        x={LABEL_AT[a][0]}
                        y={LABEL_AT[a][1] + 5}
                        textAnchor="middle"
                        fontSize={14}
                        className="fill-foreground tabular"
                      >
                        {values[a].toFixed(1)}
                      </text>
                    ) : null,
                  )
                )}
                <Arrows actions={bestActions(values)} small={view === 'actions'} />
              </>
            ) : null}

            {selected === state ? (
              <rect x={3} y={3} width={94} height={94} fill="none" stroke="var(--foreground)" strokeWidth={5} />
            ) : null}
            {onSelect && !wall && !end ? (
              <rect
                width={CELL}
                height={CELL}
                fill="transparent"
                role="button"
                tabIndex={0}
                aria-label={`Inspect square ${describeSquare(state)}`}
                aria-pressed={selected === state}
                className="focus-visible:stroke-ring cursor-pointer outline-none focus-visible:stroke-8"
                onClick={() => onSelect(state)}
                onKeyDown={(event) => {
                  if (event.key !== 'Enter' && event.key !== ' ') return
                  event.preventDefault()
                  onSelect(state)
                }}
              />
            ) : null}
          </g>
        )
      })}
      <circle
        cx={stateX(agent) * CELL + (atEnd ? 16 : 50)}
        cy={stateY(agent) * CELL + (atEnd ? 84 : 55)}
        r={small ? 11 : 22}
        fill="var(--viz-model)"
        stroke="var(--background)"
        strokeWidth={4}
        pointerEvents="none"
      />
    </svg>
  )
}

/** One arrow per best move (several if they tie). */
function Arrows({ actions, small }: { actions: Action[]; small: boolean }) {
  if (actions.length > 2) return null
  return actions.map((a) => (
    <path
      key={a}
      d={small ? 'M0,-14 L5,-6 L-5,-6 Z' : 'M0,-18 L13,3 L4,3 L4,18 L-4,18 L-4,3 L-13,3 Z'}
      transform={`translate(50, ${small ? 50 : 55}) rotate(${ARROW_TURN[a]})`}
      className="fill-foreground"
      fillOpacity={0.8}
    />
  ))
}
