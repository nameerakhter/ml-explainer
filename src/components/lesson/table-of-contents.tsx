import { CheckIcon, ChevronDownIcon, ListIcon } from 'lucide-react'
import { useSyncExternalStore } from 'react'

import type { TocSection } from './lesson-context'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn, type WithBasicProps } from '@/lib/utils'

type TableOfContentsProps = WithBasicProps<{
  sections: TocSection[]
}>

/** Desktop rail: section links with read / current / ahead markers. */
export function TableOfContentsRail({
  sections,
  className,
  style,
}: TableOfContentsProps) {
  const activeIndex = useActiveSectionIndex(sections)

  return (
    <nav
      aria-label="On this page"
      className={cn('flex flex-col gap-3', className)}
      style={style}
    >
      <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
        On this page
      </p>
      <ol className="relative flex flex-col">
        {sections.map((section, index) => {
          const state =
            index < activeIndex
              ? 'read'
              : index === activeIndex
                ? 'current'
                : 'ahead'
          return (
            <li key={section.id} className="relative flex">
              <span
                aria-hidden="true"
                className={cn(
                  'absolute inset-y-0  left-[7px] w-px',
                  index === sections.length - 1 ? 'bottom-1/2' : null,
                  index === 0 ? 'top-1/2' : null,
                  state === 'ahead' ? 'bg-border' : 'bg-primary/40',
                )}
              />
              <a
                href={`#${section.id}`}
                aria-current={state === 'current' ? 'location' : undefined}
                className={cn(
                  'relative flex items-center gap-3 py-1.5 text-sm transition-colors hover:text-foreground',
                  state === 'current'
                    ? 'font-medium text-foreground'
                    : 'text-muted-foreground',
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'flex size-[15px] shrink-0 items-center justify-center rounded-full border-2 bg-background',
                    state === 'ahead' ? 'border-border' : 'border-primary',
                    state === 'read'
                      ? 'bg-primary text-primary-foreground'
                      : null,
                  )}
                >
                  {state === 'read' ? (
                    <CheckIcon className="size-2.5" strokeWidth={3} />
                  ) : null}
                  {state === 'current' ? (
                    <span className="size-1.5 rounded-full bg-primary" />
                  ) : null}
                </span>
                <span>{section.title}</span>
                {state === 'read' ? (
                  <span className="sr-only">(read)</span>
                ) : null}
              </a>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

/** Compact "On this page" menu for narrow screens. */
export function TableOfContentsMenu({
  sections,
  className,
  style,
}: TableOfContentsProps) {
  const activeIndex = useActiveSectionIndex(sections)
  const current = sections[activeIndex] ?? sections[0]
  if (!current) return null

  return (
    <div className={cn('flex items-center', className)} style={style}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            className="h-9 max-w-full min-w-0 justify-start gap-2 bg-background/90 backdrop-blur"
          >
            <ListIcon data-icon="inline-start" />
            <span className="text-muted-foreground">
              {activeIndex + 1}/{sections.length}
            </span>
            <span className="truncate">{current.title}</span>
            <ChevronDownIcon data-icon="inline-end" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-72">
          <DropdownMenuGroup>
            <DropdownMenuLabel>On this page</DropdownMenuLabel>
            {sections.map((section, index) => (
              <DropdownMenuItem key={section.id} asChild>
                <a
                  href={`#${section.id}`}
                  className={cn(index === activeIndex ? 'font-medium' : null)}
                >
                  <span className="tabular w-5 text-muted-foreground">
                    {index + 1}
                  </span>
                  <span className="flex-1">{section.title}</span>
                  {index < activeIndex ? (
                    <CheckIcon className="text-primary" />
                  ) : null}
                </a>
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

/** Index of the section whose heading most recently passed the top third of the screen. */
function useActiveSectionIndex(sections: TocSection[]) {
  return useSyncExternalStore(
    subscribeToScroll,
    () => {
      const line = window.innerHeight * 0.35
      let active = 0
      sections.forEach((section, index) => {
        const element = document.getElementById(section.id)
        if (element && element.getBoundingClientRect().top <= line)
          active = index
      })
      return active
    },
    () => 0,
  )
}

function subscribeToScroll(onChange: () => void) {
  window.addEventListener('scroll', onChange, { passive: true })
  window.addEventListener('resize', onChange)
  return () => {
    window.removeEventListener('scroll', onChange)
    window.removeEventListener('resize', onChange)
  }
}
