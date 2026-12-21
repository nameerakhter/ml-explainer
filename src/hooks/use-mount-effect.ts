import { useEffect } from 'react'

/**
 * Runs `effect` once on mount (and its cleanup on unmount).
 * The only sanctioned way for components to sync with an external system.
 * See `.agents/skills/no-use-effect`.
 */
export function useMountEffect(effect: () => void | (() => void)) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(effect, [])
}
