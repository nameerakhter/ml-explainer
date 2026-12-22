import { useState } from 'react'

import { useMountEffect } from '@/hooks/use-mount-effect'

/**
 * Train after the first paint, so the page shows up before the math runs.
 * Returns `null` while training.
 */
export function useTrained<T>(train: () => T): T | null {
  const [model, setModel] = useState<T | null>(null)
  useMountEffect(() => {
    const timer = window.setTimeout(() => {
      const result = train()
      setModel(() => result)
    }, 50)
    return () => window.clearTimeout(timer)
  })
  return model
}
