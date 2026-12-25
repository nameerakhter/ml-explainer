import { createFileRoute, Outlet } from '@tanstack/react-router'
import { z } from 'zod'

import AppShell from '@/components/app-shell'

const repoSchema = z.object({ stargazers_count: z.number() })

export const Route = createFileRoute('/_app')({
  head: () => ({ meta: [{ title: 'ML Explainer' }] }),
  // Not awaited: the page must not wait for GitHub.
  loader: () => ({ starCount: fetchStarCount() }),
  staleTime: Infinity,
  component: () => {
    return <AppLayout />
  },
})

function AppLayout() {
  return (
    <AppShell>
      <Outlet />
    </AppShell>
  )
}

async function fetchStarCount() {
  try {
    const response = await fetch(
      'https://api.github.com/repos/nameerakhter/ml-explainer',
      { signal: AbortSignal.timeout(5000) },
    )
    if (!response.ok) return undefined
    return repoSchema.parse(await response.json()).stargazers_count
  } catch {
    return undefined
  }
}
