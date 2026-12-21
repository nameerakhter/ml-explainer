import { useEffect, useRef } from 'react'

/**
 * Calls `callback` every `delay` ms while `delay` is a number. Pass `null` to stop.
 * Used for play/pause animations. The effect lives here so widgets never call useEffect.
 */
export function useInterval(callback: () => void, delay: number | null) {
  const saved = useRef(callback)
  saved.current = callback

  useEffect(() => {
    if (delay === null) return
    const id = window.setInterval(() => saved.current(), delay)
    return () => window.clearInterval(id)
  }, [delay])
}
