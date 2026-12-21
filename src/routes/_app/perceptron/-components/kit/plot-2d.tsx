import * as d3 from 'd3'
import { useId } from 'react'

import { cn, type WithBasicProps } from '@/lib/utils'

export type Scales = {
  x: d3.ScaleLinear<number, number>
  y: d3.ScaleLinear<number, number>
}

type Plot2DProps = WithBasicProps<{
  xDomain: [number, number]
  yDomain: [number, number]
  xLabel?: string
  yLabel?: string
  /** viewBox size. The SVG scales to its container width. */
  width?: number
  height?: number
  ariaLabel: string
  ticks?: number
  children: (scales: Scales) => React.ReactNode
}>

const MARGIN = { top: 12, right: 12, bottom: 40, left: 44 }

/** Responsive SVG with linear scales, grid and labelled axes. Children draw inside. */
export default function Plot2D({
  xDomain,
  yDomain,
  xLabel,
  yLabel,
  width = 420,
  height = 420,
  ariaLabel,
  ticks = 5,
  children,
  className,
  style,
}: Plot2DProps) {
  const clipId = `plot-clip-${useId().replace(/:/g, '')}`
  const x = d3.scaleLinear().domain(xDomain).range([MARGIN.left, width - MARGIN.right])
  const y = d3.scaleLinear().domain(yDomain).range([height - MARGIN.bottom, MARGIN.top])
  const xTicks = x.ticks(ticks)
  const yTicks = y.ticks(ticks)

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={ariaLabel}
      className={cn('h-auto w-full touch-none select-none', className)}
      style={style}
    >
      <defs>
        <clipPath id={clipId}>
          <rect x={MARGIN.left} y={MARGIN.top} width={width - MARGIN.left - MARGIN.right} height={height - MARGIN.top - MARGIN.bottom} />
        </clipPath>
      </defs>
      {xTicks.map((t) => (
        <line key={`gx${t}`} x1={x(t)} x2={x(t)} y1={MARGIN.top} y2={height - MARGIN.bottom} stroke="var(--ml-grid)" strokeOpacity={0.6} />
      ))}
      {yTicks.map((t) => (
        <line key={`gy${t}`} x1={MARGIN.left} x2={width - MARGIN.right} y1={y(t)} y2={y(t)} stroke="var(--ml-grid)" strokeOpacity={0.6} />
      ))}
      <g clipPath={`url(#${clipId})`}>{children({ x, y })}</g>
      <line x1={MARGIN.left} x2={width - MARGIN.right} y1={height - MARGIN.bottom} y2={height - MARGIN.bottom} stroke="var(--ml-axis)" />
      <line x1={MARGIN.left} x2={MARGIN.left} y1={MARGIN.top} y2={height - MARGIN.bottom} stroke="var(--ml-axis)" />
      {xTicks.map((t) => (
        <text key={`tx${t}`} x={x(t)} y={height - MARGIN.bottom + 14} textAnchor="middle" className="fill-muted-foreground text-[12px]">
          {t}
        </text>
      ))}
      {yTicks.map((t) => (
        <text key={`ty${t}`} x={MARGIN.left - 6} y={y(t) + 3} textAnchor="end" className="fill-muted-foreground text-[12px]">
          {t}
        </text>
      ))}
      {xLabel ? (
        <text x={(MARGIN.left + width - MARGIN.right) / 2} y={height - 6} textAnchor="middle" className="fill-muted-foreground text-[13px]">
          {xLabel}
        </text>
      ) : null}
      {yLabel ? (
        <text
          x={12}
          y={(MARGIN.top + height - MARGIN.bottom) / 2}
          textAnchor="middle"
          transform={`rotate(-90, 12, ${(MARGIN.top + height - MARGIN.bottom) / 2})`}
          className="fill-muted-foreground text-[13px]"
        >
          {yLabel}
        </text>
      ) : null}
    </svg>
  )
}
