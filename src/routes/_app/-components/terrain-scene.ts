const GRID = 36
const EXTENT = 1.5
const PITCH = 0.62
const LEARNING_RATE = 0.05
const RAMP_STEPS = 32
const TRAIL_LENGTH = 24

type Projected = { x: number; y: number; depth: number }
export type GroundPoint = { x: number; z: number }

export type TerrainColors = {
  ramp: string[]
  line: string
  ball: string
  ink: string
}

export function height(x: number, z: number) {
  const bowl = 0.28 * (x * x + z * z)
  const valley = 0.42 * Math.exp(-((x - 0.6) ** 2 + (z + 0.4) ** 2) * 4)
  return bowl - valley + 0.12 * Math.sin(3 * x) * Math.cos(2.5 * z)
}

/** Real gradient descent on `height`, with finite differences. */
export function descend(start: GroundPoint) {
  const path = [start]
  let { x, z } = start
  const step = 1e-3
  for (let i = 0; i < 400; i++) {
    const dx = (height(x + step, z) - height(x - step, z)) / (2 * step)
    const dz = (height(x, z + step) - height(x, z - step)) / (2 * step)
    if (Math.hypot(dx, dz) < 0.02) break
    x -= LEARNING_RATE * dx
    z -= LEARNING_RATE * dz
    path.push({ x, z })
  }
  return path
}

/** Reads the theme tokens once, and builds the low-to-high color ramp. */
export function readColors(canvas: HTMLCanvasElement): TerrainColors {
  const styles = getComputedStyle(canvas)
  const token = (name: string) => styles.getPropertyValue(name).trim()
  const low = toRgb(token('--secondary'))
  const high = toRgb(token('--primary'))
  const ramp = Array.from({ length: RAMP_STEPS }, (_, i) => {
    const t = i / (RAMP_STEPS - 1)
    const mix = low.map((from, c) => Math.round(from + (high[c] - from) * t))
    return `rgb(${mix.join(' ')})`
  })
  return {
    ramp,
    line: token('--brand-4'),
    ball: token('--brand-2'),
    ink: token('--brand-ink'),
  }
}

/** Normalizes any hex notation (the minifier may shorten it) to RGB numbers. */
function toRgb(color: string) {
  const context = document.createElement('canvas').getContext('2d')
  if (!context) return [0, 0, 0]
  context.fillStyle = color
  const hex = context.fillStyle
  return [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16))
}

type Scene = {
  context: CanvasRenderingContext2D
  width: number
  height: number
  yaw: number
  colors: TerrainColors
  /** The descent path, drawn up to the ball at `ballIndex`. */
  path: GroundPoint[]
  ballIndex: number
  /** Show the whole path behind the ball, not only a short tail. */
  fullTrail: boolean
}

export function drawScene(scene: Scene) {
  const { context, colors, path, ballIndex, fullTrail } = scene
  context.clearRect(0, 0, scene.width, scene.height)

  const points: (Projected & { level: number })[] = []
  for (let row = 0; row <= GRID; row++) {
    for (let col = 0; col <= GRID; col++) {
      const x = (col / GRID) * 2 * EXTENT - EXTENT
      const z = (row / GRID) * 2 * EXTENT - EXTENT
      const y = height(x, z)
      points.push({ ...project(scene, x, y, z), level: y })
    }
  }

  const quads = []
  for (let row = 0; row < GRID; row++) {
    for (let col = 0; col < GRID; col++) {
      const at = row * (GRID + 1) + col
      const corners = [
        points[at],
        points[at + 1],
        points[at + GRID + 2],
        points[at + GRID + 1],
      ]
      quads.push({
        corners,
        depth: corners.reduce((sum, p) => sum + p.depth, 0),
        level: corners.reduce((sum, p) => sum + p.level, 0) / 4,
      })
    }
  }
  quads.sort((a, b) => b.depth - a.depth)

  context.lineWidth = 0.6
  for (const { corners, level } of quads) {
    context.beginPath()
    for (const p of corners) context.lineTo(p.x, p.y)
    context.closePath()
    const t = Math.min(1, Math.max(0, (level + 0.3) / 1.4))
    context.fillStyle = colors.ramp[Math.round(t * (RAMP_STEPS - 1))]
    context.fill()
    context.globalAlpha = 0.33
    context.strokeStyle = colors.line
    context.stroke()
    context.globalAlpha = 1
  }

  const trail = path
    .slice(fullTrail ? 0 : Math.max(0, ballIndex - TRAIL_LENGTH), ballIndex + 1)
    .map((p) => project(scene, p.x, height(p.x, p.z) + 0.05, p.z))
  const ball = trail[trail.length - 1]

  context.beginPath()
  for (const p of trail) context.lineTo(p.x, p.y)
  context.strokeStyle = colors.ball
  context.lineWidth = 3
  context.lineCap = 'round'
  context.stroke()

  context.beginPath()
  context.arc(ball.x, ball.y, Math.max(5, scene.width / 80), 0, 2 * Math.PI)
  context.fillStyle = colors.ball
  context.fill()
  context.strokeStyle = colors.ink
  context.lineWidth = 2
  context.stroke()
}

function project(
  { width, height: viewHeight, yaw }: Scene,
  x: number,
  y: number,
  z: number,
): Projected {
  const rx = x * Math.cos(yaw) - z * Math.sin(yaw)
  const rz = x * Math.sin(yaw) + z * Math.cos(yaw)
  const ry = y * Math.cos(PITCH) - rz * Math.sin(PITCH)
  const depth = y * Math.sin(PITCH) + rz * Math.cos(PITCH) + 5
  const scale = Math.min(width * 0.82, viewHeight * 1.18) / depth
  return { x: width / 2 + rx * scale, y: viewHeight * 0.68 - ry * scale, depth }
}
