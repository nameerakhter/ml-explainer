/**
 * Turns a grid of values into a small PNG data URL, drawn into an SVG <image> and smoothly
 * upscaled by the browser. Much cheaper than one <rect> per cell while a network trains.
 * Colors come from CSS tokens, resolved once per token value.
 * Kept for per-frame live training canvases: the shared SVG `Heatmap2D` is too slow to redraw there.
 */

const rgbCache = new Map<string, [number, number, number]>()

function tokenToRgb(token: string): [number, number, number] {
  const fallback: [number, number, number] = [128, 128, 128]
  if (typeof document === 'undefined') return fallback
  const value = getComputedStyle(document.documentElement).getPropertyValue(token).trim()
  if (!value) return fallback
  const cached = rgbCache.get(value)
  if (cached) return cached
  const canvas = document.createElement('canvas')
  canvas.width = 1
  canvas.height = 1
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return fallback
  ctx.fillStyle = value
  ctx.fillRect(0, 0, 1, 1)
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data
  const rgb: [number, number, number] = [r, g, b]
  rgbCache.set(value, rgb)
  return rgb
}

export type HeatmapMode =
  /** Values are probabilities in [0, 1]: class-1 color above 0.5, class-0 color below. */
  | { kind: 'probability'; strength?: number }
  /** Values are signed: class-1 color for positive, class-0 for negative, scaled by `scale`. */
  | { kind: 'signed'; scale: number; strength?: number }

/** `values` is row by row from the top, length resolution². Returns '' outside the browser. */
export function heatmapDataUrl(values: ArrayLike<number>, resolution: number, mode: HeatmapMode) {
  if (typeof document === 'undefined') return ''
  const canvas = document.createElement('canvas')
  canvas.width = resolution
  canvas.height = resolution
  const ctx = canvas.getContext('2d')
  if (!ctx) return ''
  const positive = tokenToRgb('--viz-class-b')
  const negative = tokenToRgb('--viz-class-a')
  const strength = mode.strength ?? 0.55
  const image = ctx.createImageData(resolution, resolution)
  for (let k = 0; k < resolution * resolution; k++) {
    const v = values[k]
    const signed = mode.kind === 'probability' ? (v - 0.5) * 2 : v / mode.scale
    const amount = Math.min(1, Math.abs(signed))
    const color = signed >= 0 ? positive : negative
    image.data[k * 4] = color[0]
    image.data[k * 4 + 1] = color[1]
    image.data[k * 4 + 2] = color[2]
    image.data[k * 4 + 3] = Math.round(255 * amount * strength)
  }
  ctx.putImageData(image, 0, 0)
  return canvas.toDataURL()
}
