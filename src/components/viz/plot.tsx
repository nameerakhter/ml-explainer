import * as d3 from 'd3'
import { createContext, useCallback, useContext, useId, useState } from 'react'

import { cn, invariant, type WithBasicProps } from '@/lib/utils'

export type PlotMargin = {
  top: number
  right: number
  bottom: number
  left: number
}

export type PlotContextValue = {
  /** Data → pixel scale for the x axis. */
  x: d3.ScaleLinear<number, number>
  /** Data → pixel scale for the y axis. */
  y: d3.ScaleLinear<number, number>
  width: number
  height: number
  margin: PlotMargin
  innerWidth: number
  innerHeight: number
  /** `url(#…)` value that clips drawing to the plot area. */
  clipPath: string
  /** Converts a pointer position (clientX/clientY) to data units. */
  toData: (clientX: number, clientY: number) => { x: number; y: number }
}

type PlotProps = WithBasicProps<{
  /** Accessible name, e.g. "House price against size". Required. */
  label: string
  /** Longer text description for screen readers. */
  description?: string
  xDomain: [number, number]
  yDomain: [number, number]
  xLabel?: string
  yLabel?: string
  /** Approximate number of ticks. Defaults scale with the width. */
  xTicks?: number
  yTicks?: number
  xTickFormat?: (value: number) => string
  yTickFormat?: (value: number) => string
  /** Draw light grid lines. Default `true`. */
  grid?: boolean
  /** Draw axes, ticks and labels. Default `true`. */
  axes?: boolean
  /** Width ÷ height. The height is clamped to `minHeight`…`maxHeight`. */
  aspectRatio?: number
  minHeight?: number
  maxHeight?: number
  margin?: Partial<PlotMargin>
  /** Plain children, or a render function that receives the scales. */
  children?: React.ReactNode | ((plot: PlotContextValue) => React.ReactNode)
}>

const PlotContext = createContext<PlotContextValue | null>(null)

const DEFAULT_WIDTH = 560

/**
 * Responsive SVG chart frame: d3 scales, grid, axes and labels in theme colors.
 * It measures its own width, so text stays readable on phones.
 * Children draw in data units through `usePlot()` (or the render-function form).
 */
export function Plot({
  label,
  description,
  xDomain,
  yDomain,
  xLabel,
  yLabel,
  xTicks,
  yTicks,
  xTickFormat,
  yTickFormat,
  grid = true,
  axes = true,
  aspectRatio = 16 / 10,
  minHeight = 220,
  maxHeight = 420,
  margin: marginProp,
  children,
  className,
  style,
}: PlotProps) {
  const [width, setWidth] = useState(DEFAULT_WIDTH)
  const [svg, setSvg] = useState<SVGSVGElement | null>(null)
  const id = useId()
  const clipId = `plot-clip-${id.replace(/:/g, '')}`
  const descId = `plot-desc-${id.replace(/:/g, '')}`

  const measureRef = useCallback((node: HTMLDivElement | null) => {
    if (!node) return
    const observer = new ResizeObserver(([entry]) => {
      const next = Math.round(entry.contentRect.width)
      if (next > 0) setWidth(next)
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  const height = Math.round(
    Math.min(maxHeight, Math.max(minHeight, width / aspectRatio)),
  )
  const margin: PlotMargin = {
    top: 12,
    right: 16,
    bottom: axes ? (xLabel ? 44 : 28) : 8,
    left: axes ? (yLabel ? 52 : 40) : 8,
    ...marginProp,
  }
  const innerWidth = Math.max(10, width - margin.left - margin.right)
  const innerHeight = Math.max(10, height - margin.top - margin.bottom)

  const x = d3
    .scaleLinear()
    .domain(xDomain)
    .range([margin.left, margin.left + innerWidth])
  const y = d3
    .scaleLinear()
    .domain(yDomain)
    .range([margin.top + innerHeight, margin.top])

  const toData = (clientX: number, clientY: number) => {
    const ctm = svg?.getScreenCTM()
    if (!svg || !ctm)
      return { x: x.invert(margin.left), y: y.invert(margin.top) }
    const point = new DOMPoint(clientX, clientY).matrixTransform(ctm.inverse())
    return { x: x.invert(point.x), y: y.invert(point.y) }
  }

  const context: PlotContextValue = {
    x,
    y,
    width,
    height,
    margin,
    innerWidth,
    innerHeight,
    clipPath: `url(#${clipId})`,
    toData,
  }

  const xTickValues = x.ticks(
    xTicks ?? Math.max(2, Math.floor(innerWidth / 80)),
  )
  const yTickValues = y.ticks(
    yTicks ?? Math.max(2, Math.floor(innerHeight / 50)),
  )
  const formatX = xTickFormat ?? x.tickFormat(xTickValues.length)
  const formatY = yTickFormat ?? y.tickFormat(yTickValues.length)

  return (
    <div
      ref={measureRef}
      className={cn('w-full min-w-0', className)}
      style={style}
    >
      <svg
        ref={setSvg}
        width={width}
        height={height}
        role="group"
        aria-label={label}
        aria-describedby={description ? descId : undefined}
        className="block max-w-full overflow-visible font-sans select-none"
      >
        {description ? <desc id={descId}>{description}</desc> : null}
        <defs>
          <clipPath id={clipId}>
            <rect
              x={margin.left}
              y={margin.top}
              width={innerWidth}
              height={innerHeight}
            />
          </clipPath>
        </defs>

        <g aria-hidden="true">
          {grid ? (
            <g stroke="var(--viz-grid)" strokeWidth={1}>
              {xTickValues.map((tick) => (
                <line
                  key={`gx-${tick}`}
                  x1={x(tick)}
                  x2={x(tick)}
                  y1={margin.top}
                  y2={margin.top + innerHeight}
                />
              ))}
              {yTickValues.map((tick) => (
                <line
                  key={`gy-${tick}`}
                  x1={margin.left}
                  x2={margin.left + innerWidth}
                  y1={y(tick)}
                  y2={y(tick)}
                />
              ))}
            </g>
          ) : null}

          {axes ? (
            <g className="fill-muted-foreground text-[11px]">
              <line
                x1={margin.left}
                x2={margin.left + innerWidth}
                y1={margin.top + innerHeight}
                y2={margin.top + innerHeight}
                stroke="var(--viz-axis)"
              />
              <line
                x1={margin.left}
                x2={margin.left}
                y1={margin.top}
                y2={margin.top + innerHeight}
                stroke="var(--viz-axis)"
              />
              {xTickValues.map((tick) => (
                <text
                  key={`tx-${tick}`}
                  x={x(tick)}
                  y={margin.top + innerHeight + 16}
                  textAnchor="middle"
                  className="tabular"
                >
                  {formatX(tick)}
                </text>
              ))}
              {yTickValues.map((tick) => (
                <text
                  key={`ty-${tick}`}
                  x={margin.left - 8}
                  y={y(tick)}
                  dy="0.32em"
                  textAnchor="end"
                  className="tabular"
                >
                  {formatY(tick)}
                </text>
              ))}
              {xLabel ? (
                <text
                  x={margin.left + innerWidth / 2}
                  y={height - 6}
                  textAnchor="middle"
                  className="fill-foreground text-xs font-medium"
                >
                  {xLabel}
                </text>
              ) : null}
              {yLabel ? (
                <text
                  transform={`translate(14, ${margin.top + innerHeight / 2}) rotate(-90)`}
                  textAnchor="middle"
                  className="fill-foreground text-xs font-medium"
                >
                  {yLabel}
                </text>
              ) : null}
            </g>
          ) : null}
        </g>

        <PlotContext value={context}>
          {typeof children === 'function' ? children(context) : children}
        </PlotContext>
      </svg>
    </div>
  )
}

/** Scales and size of the nearest `Plot`. */
export function usePlot() {
  const context = useContext(PlotContext)
  invariant(context, 'usePlot must be used inside <Plot>')
  return context
}
