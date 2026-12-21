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
    <header className="sticky top-0 z-40 h-(--top-bar-height) border-b bg-background/85 backdrop-blur-md supports-backdrop-filter:bg-background/75">
      <div className="mx-auto flex h-full max-w-7xl items-center gap-2 px-3 sm:gap-3 sm:px-6 xl:px-8">
        <Button
          variant="ghost"
          size="lg"
          onClick={onOpenLessons}
          aria-label="Open lessons menu"
        >
          <LibraryBigIcon data-icon="inline-start" />
          <span className="hidden sm:inline">Lessons</span>
        </Button>

        <Link
          to="/"
          className="flex shrink-0 items-center gap-2 rounded-md px-1 font-display text-lg font-semibold tracking-tight"
        >
          <Logo className="size-7 text-primary" aria-hidden="true" />
          <span className="hidden min-[400px]:inline">ML Explainer</span>
        </Link>

        <div className="hidden min-w-0 flex-1 items-center gap-2 text-sm text-muted-foreground md:flex">
          {currentLesson && track ? (
            <>
              <span aria-hidden="true" className="text-border">
                /
              </span>
              <span className="truncate">{track.title}</span>
              <span aria-hidden="true" className="text-border">
                /
              </span>
              <span className="truncate font-medium text-foreground">
                {currentLesson.title}
              </span>
            </>
          ) : null}
        </div>
        <div className="flex-1 md:hidden" />

        <Button
          variant="outline"
          size="lg"
          onClick={onOpenSearch}
          aria-label="Search lessons"
          aria-keyshortcuts="Meta+K Control+K"
          className="gap-2 text-muted-foreground md:w-56 md:justify-start"
        >
          <SearchIcon data-icon="inline-start" />
          <span className="hidden flex-1 text-left md:inline">
            Search lessons…
          </span>
          <span className="hidden items-center gap-0.5 md:flex">
            <Kbd>⌘</Kbd>
            <Kbd>K</Kbd>
          </span>
        </Button>
        <ThemeMenu />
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
      className="absolute inset-x-0 -bottom-px h-0.5 origin-left bg-primary transition-transform duration-150 ease-out"
      style={{ transform: `scaleX(${progress})` }}
    />
  )
}
