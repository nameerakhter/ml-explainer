import { useState } from 'react'

import { markerPath, type MarkerShape } from './data-point'
import { usePlot } from './plot'

import { cn } from '@/lib/utils'

export type Point = { x: number; y: number }

type DraggablePointProps = {
  x: number
  y: number
  onChange: (next: Point) => void
  /** Accessible name, e.g. "House 3" or "Ball". */
  label: string
  /** Spoken value. Default: "x 1.20, y 3.40". */
  valueText?: (point: Point) => string
  /** Which directions the point may move. Default `both`. */
  axis?: 'both' | 'x' | 'y'
  /** Keyboard step in data units. Default: 1% of each domain. Shift = 10×. */
  step?: number | [number, number]
  /** Limits in data units. Default: the plot domains. */
  bounds?: { x?: [number, number]; y?: [number, number] }
  /** Final say on a new position, e.g. snap the point onto a curve. */
  constrain?: (point: Point) => Point
  onDragStart?: () => void
  onDragEnd?: () => void
  color?: string
  shape?: MarkerShape
  radius?: number
}

/**
 * A point the reader can move with a pointer (mouse, pen, touch) or the keyboard.
 * Arrow keys move it; hold Shift for bigger steps. It has a large invisible hit area.
 */
export function DraggablePoint({
  x: dataX,
  y: dataY,
  onChange,
  label,
  valueText = defaultValueText,
  axis = 'both',
  step,
  bounds,
  constrain,
  onDragStart,
  onDragEnd,
  color = 'var(--primary)',
  shape = 'circle',
  radius = 8,
}: DraggablePointProps) {
  const plot = usePlot()
  const [dragging, setDragging] = useState(false)

  const xBounds = bounds?.x ?? sorted(plot.x.domain())
  const yBounds = bounds?.y ?? sorted(plot.y.domain())
  const [xStep, yStep] = Array.isArray(step)
    ? step
    : step !== undefined
      ? [step, step]
      : [(xBounds[1] - xBounds[0]) / 100, (yBounds[1] - yBounds[0]) / 100]

  const commit = (next: Point) => {
    const clamped = {
      x: axis === 'y' ? dataX : clamp(next.x, xBounds),
      y: axis === 'x' ? dataY : clamp(next.y, yBounds),
    }
    onChange(constrain ? constrain(clamped) : clamped)
  }

  const handleKeyDown = (event: React.KeyboardEvent<SVGGElement>) => {
    const factor = event.shiftKey ? 10 : 1
    const moves: Record<string, Point> = {
      ArrowLeft: { x: -xStep * factor, y: 0 },
      ArrowRight: { x: xStep * factor, y: 0 },
      ArrowUp: { x: 0, y: yStep * factor },
      ArrowDown: { x: 0, y: -yStep * factor },
    }
    const move = moves[event.key]
    if (!move) return
    if (axis === 'x' && move.x === 0) return
    if (axis === 'y' && move.y === 0) return
    event.preventDefault()
    commit({ x: dataX + move.x, y: dataY + move.y })
  }

  const px = plot.x(dataX)
  const py = plot.y(dataY)
  const point = { x: dataX, y: dataY }

  return (
    <g
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-roledescription="draggable point"
      aria-valuetext={valueText(point)}
      aria-valuenow={axis === 'y' ? dataY : dataX}
      aria-valuemin={axis === 'y' ? yBounds[0] : xBounds[0]}
      aria-valuemax={axis === 'y' ? yBounds[1] : xBounds[1]}
      aria-orientation={axis === 'y' ? 'vertical' : 'horizontal'}
      transform={`translate(${px}, ${py})`}
      className={cn(
        'group/point touch-none outline-none',
        dragging ? 'cursor-grabbing' : 'cursor-grab',
      )}
      onKeyDown={handleKeyDown}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId)
        setDragging(true)
        onDragStart?.()
      }}
      onPointerMove={(event) => {
        if (!dragging) return
        commit(plot.toData(event.clientX, event.clientY))
      }}
      onPointerUp={(event) => {
        if (!dragging) return
        event.currentTarget.releasePointerCapture(event.pointerId)
        setDragging(false)
        onDragEnd?.()
      }}
      onPointerCancel={() => {
        if (!dragging) return
        setDragging(false)
        onDragEnd?.()
      }}
    >
      {/* Large invisible hit area for fingers. */}
      <circle r={Math.max(22, radius + 14)} fill="transparent" />
      <circle
        r={radius + 6}
        fill="none"
        stroke="var(--ring)"
        strokeWidth={2.5}
        className="opacity-0 transition-opacity group-focus-visible/point:opacity-100"
      />
      <circle
        r={radius + 4}
        fill={color}
        className={cn(
          'transition-opacity',
          dragging ? 'opacity-25' : 'opacity-0 group-hover/point:opacity-15',
        )}
      />
      <path
        d={markerPath(shape, radius)}
        fill={color}
        stroke="var(--background)"
        strokeWidth={2}
      />
    </g>
  )
}

function defaultValueText(point: Point) {
  return `x ${point.x.toFixed(2)}, y ${point.y.toFixed(2)}`
}

function clamp(value: number, [min, max]: [number, number]) {
  return Math.min(max, Math.max(min, value))
}

function sorted(domain: number[]): [number, number] {
  const [a, b] = domain
  return a <= b ? [a, b] : [b, a]
}
