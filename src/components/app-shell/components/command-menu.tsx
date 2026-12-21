import { useNavigate } from '@tanstack/react-router'
import {
  BookOpenIcon,
  ContrastIcon,
  HomeIcon,
  MoonIcon,
  SunIcon,
} from 'lucide-react'

import {
  getDisplayStatus,
  lessonPath,
  LessonStatusDot,
} from '@/components/lesson'
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import { useTheme } from '@/hooks/use-theme'
import { CURRICULUM } from '@/lib/curriculum'
import { GLOSSARY_ENTRIES } from '@/lib/glossary'
import { getLessonStatus, useProgress } from '@/lib/progress'

type CommandMenuProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** ⌘K search over lessons (title, question, track), glossary terms and settings. */
export default function CommandMenu({ open, onOpenChange }: CommandMenuProps) {
  const navigate = useNavigate()
  const { setTheme } = useTheme()
  const progress = useProgress()

  const run = (action: () => void) => {
    onOpenChange(false)
    action()
  }

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Search lessons"
      description="Search lessons, glossary terms and settings"
    >
      <CommandInput placeholder="Search lessons, questions, terms…" />
      <CommandList className="max-h-[min(60vh,28rem)]">
        <CommandEmpty>
          No results. Try a topic like “loss” or “neural”.
        </CommandEmpty>
        {CURRICULUM.map((track) => (
          <CommandGroup key={track.id} heading={track.title}>
            {track.lessons.map((lesson) => {
              const status = getDisplayStatus(
                lesson.status,
                getLessonStatus(progress, lesson.slug),
              )
              return (
                <CommandItem
                  key={lesson.slug}
                  value={lesson.slug}
                  keywords={[lesson.title, lesson.question, track.title]}
                  disabled={lesson.status !== 'live'}
                  onSelect={() =>
                    run(() => void navigate({ to: lessonPath(lesson.slug) }))
                  }
                  className="items-start gap-3 py-2"
                >
                  <LessonStatusDot status={status} className="mt-1" />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate">{lesson.title}</span>
                    <span className="truncate text-xs text-muted-foreground">
                      {lesson.question}
                    </span>
                  </span>
                  {lesson.status !== 'live' ? (
                    <span className="text-xs text-muted-foreground">Soon</span>
                  ) : null}
                </CommandItem>
              )
            })}
          </CommandGroup>
        ))}
        <CommandGroup heading="Glossary">
          {GLOSSARY_ENTRIES.map((entry) => (
            <CommandItem
              key={entry.id}
              value={`glossary-${entry.id}`}
              keywords={[entry.term, ...(entry.aliases ?? [])]}
              onSelect={() =>
                run(() => void navigate({ to: '/glossary', hash: entry.id }))
              }
            >
              <BookOpenIcon />
              <span className="truncate">{entry.term}</span>
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="Pages">
          <CommandItem
            value="page-home"
            keywords={['home', 'start']}
            onSelect={() => run(() => void navigate({ to: '/' }))}
          >
            <HomeIcon />
            Home
          </CommandItem>
          <CommandItem
            value="page-glossary"
            keywords={['glossary', 'terms', 'definitions']}
            onSelect={() => run(() => void navigate({ to: '/glossary' }))}
          >
            <BookOpenIcon />
            Glossary
          </CommandItem>
        </CommandGroup>
        <CommandGroup heading="Theme">
          <CommandItem
            value="theme-light"
            keywords={['light', 'theme']}
            onSelect={() => run(() => setTheme('light'))}
          >
            <SunIcon />
            Light theme
          </CommandItem>
          <CommandItem
            value="theme-dark"
            keywords={['dark', 'theme']}
            onSelect={() => run(() => setTheme('dark'))}
          >
            <MoonIcon />
            Dark theme
          </CommandItem>
          <CommandItem
            value="theme-system"
            keywords={['system', 'theme']}
            onSelect={() => run(() => setTheme('system'))}
          >
            <ContrastIcon />
            System theme
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  )
}
