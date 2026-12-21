import { useEffect, useEffectEvent } from 'react'

/**
 * Calls `callback` every `delayMs` milliseconds. Pass `null` to pause.
 * The callback always sees the latest props and state.
 */
export function useInterval(callback: () => void, delayMs: number | null) {
  const onTick = useEffectEvent(callback)

  useEffect(() => {
    if (delayMs === null) return
    const id = window.setInterval(() => onTick(), delayMs)
    return () => window.clearInterval(id)
  }, [delayMs])
}
