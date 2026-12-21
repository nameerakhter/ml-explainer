import { RouterProvider, createRouter } from '@tanstack/react-router'

import { Toaster } from './components/ui/sonner'
import { ThemeProvider } from './components/ui/theme-provider'
import { routeTree } from './routeTree.gen'

const router = createRouter({ routeTree, scrollRestoration: true })

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

export default function App() {
  return (
    <ThemeProvider>
      <RouterProvider router={router} />
      <Toaster />
    </ThemeProvider>
  )
}
