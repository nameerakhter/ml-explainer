import { Link } from '@tanstack/react-router'
import { LibraryBigIcon, SearchIcon } from 'lucide-react'

import ThemeMenu from './theme-menu'

import { Button } from '@/components/ui/button'
import { Kbd } from '@/components/ui/kbd'
import { Logo } from '@/components/ui/logo'
import { useScrollProgress } from '@/hooks/use-scroll-progress'
import { getTrack, type ALL_LESSONS } from '@/lib/curriculum'

type TopBarProps = {
  currentLesson?: (typeof ALL_LESSONS)[number]
  onOpenLessons: () => void
  onOpenSearch: () => void
}

export default function TopBar({
  currentLesson,
  onOpenLessons,
  onOpenSearch,
}: TopBarProps) {
  const track = currentLesson ? getTrack(currentLesson.trackId) : undefined

  return (
    <header className="sticky top-0 z-40 h-(--top-bar-height) border-b bg-background/92">
      <div className="mx-auto flex h-full max-w-7xl items-center gap-2 px-3 sm:gap-3 sm:px-6 xl:px-8">
        <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
          <Button
            variant="ghost"
            size="lg"
            onClick={onOpenLessons}
            aria-label="Open lessons menu"
            className="h-11 min-w-11"
          >
            <LibraryBigIcon data-icon="inline-start" />
            <span className="hidden sm:inline">Lessons</span>
          </Button>

          <Link
            to="/"
            className="flex h-11 shrink-0 items-center gap-2 rounded-md px-1 font-display text-lg font-semibold tracking-tight"
          >
            <Logo className="size-7 text-primary" aria-hidden="true" />
            <span className="hidden min-[400px]:inline">ML Explainer</span>
          </Link>

          <div className="hidden min-w-0 flex-1 items-center gap-2 font-mono text-[0.8125rem] text-muted-foreground md:flex">
            {currentLesson && track ? (
              <>
                <span aria-hidden="true" className="text-border">
                  /
                </span>
                <span className="shrink-4 truncate">{track.title}</span>
                <span aria-hidden="true" className="text-border">
                  /
                </span>
                <span className="truncate font-medium text-foreground">
                  {currentLesson.title}
                </span>
              </>
            ) : null}
          </div>
        </div>

        <Button
          variant="outline"
          size="lg"
          onClick={onOpenSearch}
          aria-label="Search lessons"
          aria-keyshortcuts="Meta+K Control+K"
          className="h-11 min-w-11 gap-2 text-muted-foreground md:w-56 md:justify-start lg:w-72"
        >
          <SearchIcon data-icon="inline-start" />
          <span className="hidden flex-1 text-left md:inline">
            Search lessons…
          </span>
          <span className="hidden items-center gap-0.5 md:flex">
            <Kbd className="font-mono">⌘</Kbd>
            <Kbd className="font-mono">K</Kbd>
          </span>
        </Button>
        <div className="flex justify-end lg:flex-1">
          <ThemeMenu />
        </div>
      </div>
      {currentLesson ? <ReadingProgress /> : null}
    </header>
  )
}

function ReadingProgress() {
  const progress = useScrollProgress()
  return (
    <div
      aria-hidden="true"
      className="absolute -bottom-px left-0 h-0.5 bg-primary transition-[width] duration-150 ease-out"
      style={{ width: `${progress * 100}%` }}
    >
      <span className="absolute top-1/2 right-0 size-2.5 -translate-y-1/2 rounded-full border border-brand-ink bg-brand-2" />
    </div>
  )
}
