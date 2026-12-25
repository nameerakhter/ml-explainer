import { Link } from '@tanstack/react-router'
import { LibraryBigIcon, SearchIcon } from 'lucide-react'

import GitHubLink from './github-link'
import ThemeMenu from './theme-menu'

import { Button } from '@/components/ui/button'
import { Kbd } from '@/components/ui/kbd'
import { Logo } from '@/components/ui/logo'
import { TrackSwatch } from '@/components/ui/track-stamp'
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
    <header className="sticky top-0 z-40 h-(--top-bar-height) border-b bg-background">
      <div className="mx-auto flex h-full max-w-7xl items-center gap-2 px-3 sm:gap-3 sm:px-6 xl:px-8">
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
          className="flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-md px-1 font-display text-lg font-extrabold tracking-tight"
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
              <TrackSwatch trackId={track.id} />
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
          className="h-11 min-w-11 gap-2 border-input bg-card text-muted-foreground md:w-56 md:justify-start"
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
        <GitHubLink className="hidden lg:inline-flex">
          Star<span className="sr-only"> ML Explainer on GitHub</span>
        </GitHubLink>
        <ThemeMenu />
      </div>
      {currentLesson ? <ReadingProgress /> : null}
    </header>
  )
}

/** A row of perforation dots that fill as the reader scrolls. */
function ReadingProgress() {
  const progress = useScrollProgress()
  return (
    <div aria-hidden="true" className="absolute inset-x-0 bottom-[-3px] h-1.5">
      <div className="absolute inset-0 bg-[radial-gradient(circle,var(--border)_2.5px,transparent_3px)] bg-size-[12px_6px]" />
      <div
        className="absolute inset-0 bg-[radial-gradient(circle,var(--primary)_2.5px,transparent_3px)] bg-size-[12px_6px]"
        style={{ clipPath: `inset(0 ${(1 - progress) * 100}% 0 0)` }}
      />
    </div>
  )
}
