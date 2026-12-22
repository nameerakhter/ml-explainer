import { PauseIcon, PlayIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { descend, drawScene, readColors } from './terrain-scene'

import { Button } from '@/components/ui/button'
import { useReducedMotion } from '@/hooks/use-reduced-motion'
import { cn, type WithBasicProps } from '@/lib/utils'

const BASE_YAW = 0.6
const ROLL_SECONDS = 4
const REST_SECONDS = 3
const DRIFT_SECONDS = 24
const PATHS = [
  { x: -1.3, z: 1.1 },
  { x: 1.3, z: 1.2 },
  { x: -1.1, z: -1.3 },
  { x: 1.35, z: -1.3 },
].map(descend)

/** The loss landscape of the hero: a ball rolls downhill on a 3D surface. */
export default function Terrain({ className, style }: WithBasicProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  // Survives pause and resume, so the scene continues where it stopped.
  const elapsedRef = useRef(0)
  const [paused, setPaused] = useState(false)
  const reducedMotion = useReducedMotion()

  useEffect(
    function animateTerrain() {
      const canvas = canvasRef.current
      const context = canvas?.getContext('2d')
      if (!canvas || !context) return

      let colors = readColors(canvas)
      let pointerYaw = 0
      let onScreen = true
      let frame = 0
      let previous: number | undefined

      function draw() {
        if (!canvas || !context) return
        const elapsed = elapsedRef.current
        const cycle = ROLL_SECONDS + REST_SECONDS
        const path = PATHS[Math.floor(elapsed / cycle) % PATHS.length]
        const rolled = Math.min(1, (elapsed % cycle) / ROLL_SECONDS)
        drawScene({
          context,
          colors,
          path,
          width: canvas.clientWidth,
          height: canvas.clientHeight,
          yaw: reducedMotion
            ? BASE_YAW
            : BASE_YAW +
              0.15 * Math.sin((2 * Math.PI * elapsed) / DRIFT_SECONDS) +
              pointerYaw,
          ballIndex: reducedMotion
            ? path.length - 1
            : Math.floor(rolled * (path.length - 1)),
          fullTrail: reducedMotion,
        })
      }

      function resize() {
        if (!canvas || !context) return
        const ratio = Math.min(window.devicePixelRatio, 2)
        canvas.width = canvas.clientWidth * ratio
        canvas.height = canvas.clientHeight * ratio
        context.setTransform(ratio, 0, 0, ratio, 0, 0)
        draw()
      }

      function tick(now: number) {
        elapsedRef.current += Math.min(0.1, (now - (previous ?? now)) / 1000)
        previous = now
        draw()
        frame = requestAnimationFrame(tick)
      }

      function toggleLoop() {
        cancelAnimationFrame(frame)
        previous = undefined
        if (onScreen && !document.hidden && !paused && !reducedMotion) {
          frame = requestAnimationFrame(tick)
        }
      }

      function followPointer(event: PointerEvent) {
        if (event.pointerType !== 'mouse') return
        pointerYaw = (event.clientX / window.innerWidth - 0.5) * 0.2
      }

      const sizeObserver = new ResizeObserver(resize)
      sizeObserver.observe(canvas)
      const viewObserver = new IntersectionObserver(([entry]) => {
        onScreen = entry.isIntersecting
        toggleLoop()
      })
      viewObserver.observe(canvas)
      const themeObserver = new MutationObserver(() => {
        colors = readColors(canvas)
        draw()
      })
      themeObserver.observe(document.documentElement, {
        attributeFilter: ['class'],
      })
      document.addEventListener('visibilitychange', toggleLoop)
      window.addEventListener('pointermove', followPointer)
      toggleLoop()

      return () => {
        cancelAnimationFrame(frame)
        sizeObserver.disconnect()
        viewObserver.disconnect()
        themeObserver.disconnect()
        document.removeEventListener('visibilitychange', toggleLoop)
        window.removeEventListener('pointermove', followPointer)
      }
    },
    [paused, reducedMotion],
  )

  return (
    <div className={cn('flex flex-col', className)} style={style}>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none min-h-0 w-full flex-1"
      />
      <div className="flex items-center justify-end gap-3 px-4 sm:px-6 lg:pb-16 xl:px-8">
        <p className="text-sm text-muted-foreground">
          Learning means rolling downhill to fewer mistakes.
        </p>
        {reducedMotion ? null : (
          <Button
            variant="outline"
            size="icon-lg"
            className="size-11 shrink-0"
            aria-label={paused ? 'Play animation' : 'Pause animation'}
            onClick={() => setPaused(!paused)}
          >
            {paused ? <PlayIcon /> : <PauseIcon />}
          </Button>
        )}
      </div>
    </div>
  )
}
