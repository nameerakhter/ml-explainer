import { useRouterState } from '@tanstack/react-router'
import { useState } from 'react'
import { useHotkeys } from 'react-hotkeys-hook'

import CommandMenu from './components/command-menu'
import CurriculumSheet from './components/curriculum-sheet'
import SiteFooter from './components/site-footer'
import TopBar from './components/top-bar'

import { getLesson } from '@/lib/curriculum'

type AppShellProps = React.PropsWithChildren

/**
 * Book-like shell: sticky top bar, curriculum sheet (left drawer), ⌘K lesson search, footer.
 * Everything reads from `src/lib/curriculum.ts`; there are no hard-coded nav links.
 */
export default function AppShell({ children }: AppShellProps) {
  const [commandOpen, setCommandOpen] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(false)
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  })
  const currentLesson = getLesson(pathname.split('/').filter(Boolean)[0] ?? '')

  useHotkeys('mod+k', () => setCommandOpen((open) => !open), {
    preventDefault: true,
    enableOnFormTags: true,
  })

  return (
    <div className="flex min-h-svh flex-col">
      <a
        href="#main"
        className="sr-only z-60 rounded-md bg-primary px-3 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to content
      </a>
      <TopBar
        currentLesson={currentLesson}
        onOpenLessons={() => setSheetOpen(true)}
        onOpenSearch={() => setCommandOpen(true)}
      />
      <main id="main" className="flex flex-1 flex-col">
        {children}
      </main>
      <SiteFooter onOpenLessons={() => setSheetOpen(true)} />

      <CurriculumSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        currentSlug={currentLesson?.slug}
      />
      <CommandMenu open={commandOpen} onOpenChange={setCommandOpen} />
    </div>
  )
}
