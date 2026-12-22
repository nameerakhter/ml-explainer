import { useState } from 'react'

import type { Grid } from '@/lib/ml/convolution'
import { cn } from '@/lib/utils'

/** White for 9, black for 0. Pixel data is real grayscale, so it ignores the theme. */
export function pixelStyle(value: number): React.CSSProperties {
  const light = Math.round((Math.min(Math.max(value, 0), 9) / 9) * 100)
  return { background: `hsl(0 0% ${light}%)`, color: light > 55 ? '#000' : '#fff' }
}

/** Orange for positive, blue for negative. Stronger color means a bigger number. */
export function signedStyle(value: number, max: number): React.CSSProperties {
  const amount = max > 0 ? Math.min(1, Math.abs(value) / max) : 0
  const token = value >= 0 ? '--viz-class-b' : '--viz-class-a'
  return { background: `color-mix(in oklab, var(${token}) ${Math.round(amount * 55)}%, var(--card))` }
}

export function formatCell(value: number) {
  const rounded = Math.round(value * 10) / 10
  return String(rounded).replace('-', '−')
}

type Box = { row: number; col: number; size: number }

function inBox(box: Box | undefined, r: number, c: number) {
  return !!box && r >= box.row && r < box.row + box.size && c >= box.col && c < box.col + box.size
}

type GridViewProps = {
  label: string
  grid: Grid
  cellStyle: (value: number) => React.CSSProperties
  /** Cells to outline, e.g. the kernel window. */
  highlight?: Box
  /** How many cells (row by row) are computed. Later cells show "·". */
  filled?: number
  /** Makes every cell a button. Arrow keys move between cells. */
  onSelect?: (row: number, col: number) => void
  /** Words for what pressing a cell does, e.g. "toggle this pixel". */
  action?: string
  className?: string
}

/** A square grid of numbers: an image, a feature map or a pooled map. */
export function GridView({
  label,
  grid,
  cellStyle,
  highlight,
  filled = Infinity,
  onSelect,
  action,
  className,
}: GridViewProps) {
  const cols = grid[0].length
  const [focus, setFocus] = useState(0)
  const active = Math.min(focus, grid.length * cols - 1)

  function onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const steps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols, ArrowDown: cols }
    const next = active + (steps[event.key] ?? 0)
    if (!(event.key in steps) || next < 0 || next >= grid.length * cols) return
    event.preventDefault()
    setFocus(next)
    event.currentTarget.querySelectorAll('button')[next]?.focus()
  }

  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <p className="text-sm font-medium">{label}</p>
      <div
        role="group"
        aria-label={label}
        onKeyDown={onSelect ? onKeyDown : undefined}
        className="grid gap-0.5"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      >
        {grid.flatMap((row, r) =>
          row.map((value, c) => {
            const index = r * cols + c
            const known = index < filled
            const props = {
              className: cn(
                'tabular flex aspect-square min-w-0 items-center justify-center rounded-sm border text-[11px] sm:text-xs',
                inBox(highlight, r, c) ? 'border-viz-highlight ring-2 ring-viz-highlight' : null,
              ),
              style: known ? cellStyle(value) : undefined,
              children: known ? formatCell(value) : '·',
            }
            return onSelect ? (
              <button
                key={index}
                type="button"
                tabIndex={index === active ? 0 : -1}
                onFocus={() => setFocus(index)}
                onClick={() => onSelect(r, c)}
                aria-label={`Row ${r + 1}, column ${c + 1}: ${known ? formatCell(value) : 'not computed yet'}${action ? `. Press to ${action}.` : ''}`}
                {...props}
                className={cn(props.className, 'cursor-pointer outline-none focus-visible:ring-3 focus-visible:ring-ring')}
              />
            ) : (
              <div key={index} {...props} />
            )
          }),
        )}
      </div>
    </div>
  )
}
