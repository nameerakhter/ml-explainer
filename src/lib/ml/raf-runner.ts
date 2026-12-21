/**
 * A tiny animation-loop store for training demos.
 *
 * - `tick()` runs once per animation frame while playing. Do a small batch of work in it
 *   (a few training steps), so the main thread never blocks for long. Return `false` to stop
 *   playing, `'idle'` when nothing changed this frame (no re-render), anything else to continue.
 * - Works with React's `useSyncExternalStore(runner.subscribe, runner.getSnapshot)`.
 *   When the last subscriber leaves (the widget unmounts), the frame loop stops.
 * - `getSnapshot()` returns a number that changes whenever the runner calls `notify()`.
 */

export type RafRunner = {
  subscribe: (listener: () => void) => () => void
  getSnapshot: () => number
  /** Tell subscribers that the underlying state changed. */
  notify: () => void
  play: () => void
  pause: () => void
  toggle: () => void
  isPlaying: () => boolean
}

export type TickResult = boolean | 'idle' | void

export function createRafRunner(tick: () => TickResult): RafRunner {
  const listeners = new Set<() => void>()
  let version = 0
  let playing = false
  let frame: number | null = null

  const notify = () => {
    version++
    for (const listener of listeners) listener()
  }

  const schedule = () => {
    if (frame !== null || !playing || listeners.size === 0) return
    if (typeof requestAnimationFrame === 'undefined') return
    frame = requestAnimationFrame(loop)
  }

  const cancel = () => {
    if (frame !== null) cancelAnimationFrame(frame)
    frame = null
  }

  function loop() {
    frame = null
    if (!playing) return
    const result = tick()
    if (result === false) playing = false
    if (result !== 'idle') notify()
    schedule()
  }

  const play = () => {
    if (playing) return
    playing = true
    notify()
    schedule()
  }

  const pause = () => {
    if (!playing) return
    playing = false
    cancel()
    notify()
  }

  return {
    subscribe(listener) {
      listeners.add(listener)
      schedule()
      return () => {
        listeners.delete(listener)
        if (listeners.size === 0) cancel()
      }
    },
    getSnapshot: () => version,
    notify,
    play,
    pause,
    toggle: () => (playing ? pause() : play()),
    isPlaying: () => playing,
  }
}
