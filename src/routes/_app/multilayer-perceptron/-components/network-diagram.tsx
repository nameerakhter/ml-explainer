import { useCallback, useState } from 'react'

import { getBias, getWeight, type Network } from '@/lib/ml/nn'
import { cn, type WithBasicProps } from '@/lib/utils'

export type NeuronRef = { layer: number; unit: number }

type NetworkDiagramProps = WithBasicProps<{
  net: Network
  /** Activations for the probe input, one array per layer, input layer first. */
  activations: number[][]
  inputLabels?: string[]
  /** Highlight one hidden neuron. */
  selected?: NeuronRef | null
  /** Called when a hidden neuron is hovered, focused or tapped (null when the pointer leaves). */
  onHover?: (neuron: NeuronRef | null) => void
  onToggle?: (neuron: NeuronRef) => void
  /** Show numbers inside the nodes. */
  showValues?: boolean
  /** Scale for edge widths: a weight of this size or more gets the thickest line. */
  weightScale?: number
  /** Height in pixels. The width follows the container, so the text keeps its size on phones. */
  height?: number
}>

const DEFAULT_WIDTH = 520
/** Space left and right of the node columns, for the input values and the output percentage. */
const PAD_X = 70

/** Positive = class B color (orange), negative = class A color (blue). */
const sign = (v: number) => (v >= 0 ? 'var(--viz-class-b)' : 'var(--viz-class-a)')
const fmt = (v: number) => (v < 0 ? `−${Math.abs(v).toFixed(2)}` : v.toFixed(2))

/**
 * Network diagram. Edge width = size of the weight, edge color = its sign.
 * Node brightness = how strongly the neuron is active for the probe input (color = sign).
 */
export default function NetworkDiagram({
  net,
  activations,
  inputLabels = ['x₁', 'x₂'],
  selected = null,
  onHover,
  onToggle,
  showValues = false,
  weightScale = 3,
  height = 260,
  className,
  style,
}: NetworkDiagramProps) {
  const [width, setWidth] = useState(DEFAULT_WIDTH)
  // Measure the container so the SVG draws at real pixel size: text stays 12px on a phone.
  const measureRef = useCallback((node: HTMLDivElement | null) => {
    if (!node) return
    const observer = new ResizeObserver(([entry]) => {
      const next = Math.round(entry.contentRect.width)
      if (next > 0) setWidth(next)
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  const sizes = net.config.sizes
  const columns = sizes.length
  const padX = PAD_X
  const padTop = 24
  const padBottom = 30
  const colX = (c: number) => padX + (c * (width - 2 * padX)) / (columns - 1)
  const maxUnits = Math.max(...sizes)
  const spacing = Math.min(52, (height - padTop - padBottom) / Math.max(1, maxUnits - 1))
  const radius = Math.max(8, Math.min(17, spacing * 0.36))
  const rowY = (c: number, unit: number) => {
    const n = sizes[c]
    const mid = padTop + (height - padTop - padBottom) / 2
    return mid + (unit - (n - 1) / 2) * spacing
  }

  const edges: React.ReactNode[] = []
  for (let l = 0; l < columns - 1; l++) {
    for (let j = 0; j < sizes[l + 1]; j++) {
      for (let i = 0; i < sizes[l]; i++) {
        const w = getWeight(net, l, i, j)
        const strength = Math.min(1, Math.abs(w) / weightScale)
        const touchesSelected =
          selected && ((selected.layer === l + 1 && selected.unit === j) || (selected.layer === l && selected.unit === i))
        edges.push(
          <line
            key={`e${l}-${i}-${j}`}
            x1={colX(l)}
            y1={rowY(l, i)}
            x2={colX(l + 1)}
            y2={rowY(l + 1, j)}
            stroke={sign(w)}
            strokeWidth={0.5 + strength * 4.5}
            strokeOpacity={selected && !touchesSelected ? 0.12 : 0.25 + strength * 0.6}
          >
            <title>{`weight ${fmt(w)}`}</title>
          </line>,
        )
      }
    }
  }

  const nodes: React.ReactNode[] = []
  for (let c = 0; c < columns; c++) {
    const isInput = c === 0
    const isOutput = c === columns - 1
    for (let unit = 0; unit < sizes[c]; unit++) {
      const a = activations[c]?.[unit] ?? 0
      const brightness = isOutput ? Math.abs(a - 0.5) * 2 : Math.min(1, Math.abs(a))
      const color = isOutput ? (a >= 0.5 ? 'var(--viz-class-b)' : 'var(--viz-class-a)') : sign(a)
      const cx = colX(c)
      const cy = rowY(c, unit)
      const isSelected = selected?.layer === c && selected.unit === unit
      const interactive = !isInput && !isOutput && (onHover || onToggle)
      const label = isInput
        ? `${inputLabels[unit] ?? `input ${unit + 1}`} = ${fmt(a)}`
        : isOutput
          ? `output: ${(a * 100).toFixed(0)}% chance the light is on`
          : `hidden layer ${c}, neuron ${unit + 1}: activation ${fmt(a)}, bias ${fmt(getBias(net, c - 1, unit))}`
      nodes.push(
        <g
          key={`n${c}-${unit}`}
          role={interactive ? 'button' : undefined}
          tabIndex={interactive ? 0 : undefined}
          aria-label={label}
          aria-pressed={interactive ? isSelected : undefined}
          className={cn(interactive && 'cursor-pointer outline-none')}
          onPointerEnter={interactive ? () => onHover?.({ layer: c, unit }) : undefined}
          onPointerLeave={interactive ? () => onHover?.(null) : undefined}
          onFocus={interactive ? () => onHover?.({ layer: c, unit }) : undefined}
          onBlur={interactive ? () => onHover?.(null) : undefined}
          onClick={interactive ? () => onToggle?.({ layer: c, unit }) : undefined}
          onKeyDown={
            interactive
              ? (event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    onToggle?.({ layer: c, unit })
                  }
                }
              : undefined
          }
        >
          <title>{label}</title>
          {interactive ? <circle cx={cx} cy={cy} r={radius + 8} fill="transparent" /> : null}
          <circle cx={cx} cy={cy} r={radius} fill="var(--card)" />
          <circle cx={cx} cy={cy} r={radius} fill={color} fillOpacity={0.12 + 0.88 * brightness} />
          <circle
            cx={cx}
            cy={cy}
            r={radius}
            fill="none"
            stroke={isSelected ? 'var(--viz-highlight)' : 'var(--foreground)'}
            strokeOpacity={isSelected ? 1 : 0.5}
            strokeWidth={isSelected ? 3.5 : 1.25}
          />
          {isInput || isOutput || showValues ? (
            <text
              x={isInput ? cx - radius - 6 : isOutput ? cx + radius + 6 : cx}
              y={cy + 4}
              textAnchor={isInput ? 'end' : isOutput ? 'start' : 'middle'}
              className="fill-foreground font-mono text-[12px]"
            >
              {isInput ? fmt(a) : isOutput ? `${(a * 100).toFixed(0)}%` : a.toFixed(1)}
            </text>
          ) : null}
        </g>,
      )
    }
  }

  return (
    <div ref={measureRef} className={cn('w-full min-w-0', className)} style={style}>
      <svg width={width} height={height} role="group" aria-label="Network diagram" className="block max-w-full select-none">
        {edges}
        {nodes}
        {sizes.map((_, c) => (
          <text key={`c${c}`} x={colX(c)} y={height - 6} textAnchor="middle" className="fill-muted-foreground text-[12px]">
            {c === 0 ? 'inputs' : c === columns - 1 ? 'output' : columns > 3 ? `hidden ${c}` : 'hidden layer'}
          </text>
        ))}
      </svg>
    </div>
  )
}
