import { useSyncExternalStore } from 'react'

/** How far the page is scrolled, from 0 (top) to 1 (bottom). */
export function useScrollProgress() {
  return useSyncExternalStore(subscribe, getSnapshot, () => 0)
}

function subscribe(onChange: () => void) {
  window.addEventListener('scroll', onChange, { passive: true })
  window.addEventListener('resize', onChange)
  return () => {
    window.removeEventListener('scroll', onChange)
    window.removeEventListener('resize', onChange)
  }
}

function getSnapshot() {
  const max = document.documentElement.scrollHeight - window.innerHeight
  if (max <= 0) return 0
  // Round so tiny scroll changes do not re-render.
  return Math.round(Math.min(1, Math.max(0, window.scrollY / max)) * 200) / 200
}
