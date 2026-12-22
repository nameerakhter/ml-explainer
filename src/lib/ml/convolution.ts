/**
 * Convolution and pooling on small grayscale grids. Pure functions, no React.
 *
 * As in deep-learning libraries, "convolution" here means cross-correlation: the kernel is
 * not flipped. Images are rows of numbers, `grid[row][col]`.
 */

export type Grid = number[][]

export function makeGrid(rows: number, cols: number, fill: (r: number, c: number) => number): Grid {
  return Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (__, c) => fill(r, c)))
}

/** Output side length: floor((n + 2p − k) / s) + 1. */
export function outputSize(size: number, kernel: number, stride = 1, padding = 0) {
  return Math.floor((size + 2 * padding - kernel) / stride) + 1
}

/** The part of `grid` that a `size × size` window with its top-left corner at (row, col) covers. */
export function windowAt(grid: Grid, row: number, col: number, size: number): Grid {
  return makeGrid(size, size, (r, c) => grid[row + r][col + c])
}

/** Multiply two same-shaped grids cell by cell. */
export function multiplyCells(a: Grid, b: Grid): Grid {
  return a.map((row, r) => row.map((v, c) => v * b[r][c]))
}

export function sumCells(grid: Grid) {
  return grid.reduce((total, row) => total + row.reduce((s, v) => s + v, 0), 0)
}

/** Slide the kernel over the image (stride 1, no padding). Each stop gives one output number. */
export function convolve(image: Grid, kernel: Grid): Grid {
  const size = kernel.length
  return makeGrid(
    outputSize(image.length, size),
    outputSize(image[0].length, size),
    (r, c) => sumCells(multiplyCells(windowAt(image, r, c, size), kernel)),
  )
}

export function relu(grid: Grid): Grid {
  return grid.map((row) => row.map((v) => Math.max(0, v)))
}

/** Keep the largest number of every `size × size` block. Leftover rows and columns are dropped. */
export function maxPool(grid: Grid, size = 2): Grid {
  return makeGrid(Math.floor(grid.length / size), Math.floor(grid[0].length / size), (r, c) =>
    Math.max(...windowAt(grid, r * size, c * size, size).flat()),
  )
}

/** Move every column `by` places to the right. Empty columns fill with 0. */
export function shiftRight(grid: Grid, by: number): Grid {
  return grid.map((row) => row.map((_, c) => (c - by >= 0 ? row[c - by] : 0)))
}

/** Read a typed kernel value: "2", "-1", "0.5" or "1/9". Unfinished or invalid text counts as 0. */
export function parseWeight(text: string) {
  const [top, bottom, extra] = text.replace('−', '-').split('/')
  if (extra !== undefined) return 0
  const value = bottom === undefined ? Number(top) : Number(top) / Number(bottom)
  return Number.isFinite(value) ? value : 0
}

export type LayerSpec =
  | { kind: 'conv'; kernels: number; size: number }
  | { kind: 'pool'; size: number }
  | { kind: 'dense'; units: number }

export type LayerShape = {
  spec: LayerSpec
  /** Height and width of each feature map (1 × 1 for a dense layer). */
  side: number
  channels: number
  /** Numbers the layer learns. */
  parameters: number
  /** Width of the input patch that one output number depends on. */
  receptiveField: number
}

/** Shapes and parameter counts for a stack of layers on a square image (stride 1, no padding). */
export function describeStack(side: number, channels: number, layers: LayerSpec[]): LayerShape[] {
  let current = { side, channels, receptiveField: 1, jump: 1 }
  return layers.map((spec) => {
    let parameters = 0
    if (spec.kind === 'conv') {
      // Each kernel spans every input channel and has one bias.
      parameters = (spec.size * spec.size * current.channels + 1) * spec.kernels
      current = {
        side: outputSize(current.side, spec.size),
        channels: spec.kernels,
        receptiveField: current.receptiveField + (spec.size - 1) * current.jump,
        jump: current.jump,
      }
    } else if (spec.kind === 'pool') {
      current = {
        side: outputSize(current.side, spec.size, spec.size),
        channels: current.channels,
        receptiveField: current.receptiveField + (spec.size - 1) * current.jump,
        jump: current.jump * spec.size,
      }
    } else {
      parameters = denseParameters(current.side * current.side * current.channels, spec.units)
      current = { side: 1, channels: spec.units, receptiveField: side, jump: current.jump }
    }
    return {
      spec,
      side: current.side,
      channels: current.channels,
      parameters,
      receptiveField: current.receptiveField,
    }
  })
}

/** Weights plus one bias per unit in a fully connected layer. */
export function denseParameters(inputs: number, units: number) {
  return inputs * units + units
}
