import { useState, useSyncExternalStore } from 'react'

import { createRafRunner, type RafRunner, type TickResult } from '@/lib/ml/raf-runner'

/**
 * Creates one animation-loop runner for the component's lifetime and re-renders on every
 * `notify()`. The loop stops automatically when the component unmounts.
 * `tick` must read mutable state through refs or objects it closes over (it is captured once).
 */
export function useRafRunner(tick: () => TickResult): RafRunner {
  const [runner] = useState(() => createRafRunner(tick))
  useSyncExternalStore(runner.subscribe, runner.getSnapshot, runner.getSnapshot)
  return runner
}
