import { useMeasure } from '@uidotdev/usehooks'

/** Measures the width of a chart container so SVG text stays a readable size on phones. */
export function useChartWidth<T extends Element = HTMLDivElement>(fallback = 560) {
  const [ref, { width }] = useMeasure<T>()
  return [ref, Math.max(260, Math.round(width ?? fallback))] as const
}
