import { createFileRoute, Outlet } from '@tanstack/react-router'

import AppShell from '@/components/app-shell'

export const Route = createFileRoute('/_app')({
  head: () => ({ meta: [{ title: 'ML Explainer' }] }),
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
