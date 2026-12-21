import type { TocSection } from './lesson-context'
import { TableOfContentsMenu, TableOfContentsRail } from './table-of-contents'

import { cn, type WithBasicProps } from '@/lib/utils'

type LessonBodyProps = WithBasicProps<
  React.PropsWithChildren<{
    sections: TocSection[]
    /** Rendered after the sections, full width of the reading column. */
    after?: React.ReactNode
  }>
>

/**
 * Reading layout shared by `LessonLayout` and the legacy `ExplainerArticle`:
 * sticky TOC rail on wide screens (≥1280px), a sticky "On this page" menu below that.
 */
export function LessonBody({
  sections,
  after,
  children,
  className,
  style,
}: LessonBodyProps) {
  return (
    <div
      className={cn(
        'mx-auto w-full max-w-7xl px-4 sm:px-6 xl:grid xl:grid-cols-[13rem_minmax(0,1fr)] xl:gap-14 xl:px-8',
        className,
      )}
      style={style}
    >
      <aside className="hidden xl:block">
        {sections.length > 0 ? (
          <TableOfContentsRail
            sections={sections}
            className="sticky top-[calc(var(--top-bar-height)+2.5rem)] max-h-[calc(100vh-var(--top-bar-height)-4rem)] overflow-y-auto pt-12"
          />
        ) : null}
      </aside>

      <div className="flex max-w-216 min-w-0 flex-col">
        {sections.length > 0 ? (
          <TableOfContentsMenu
            sections={sections}
            className="sticky top-[calc(var(--top-bar-height)+0.5rem)] z-20 -mb-4 pt-4 xl:hidden"
          />
        ) : null}
        <div className="figure-counter-reset flex flex-col gap-20 py-12 md:gap-24">
          {children}
        </div>
        {after ? (
          <div className="flex flex-col gap-12 pb-16">{after}</div>
        ) : null}
      </div>
    </div>
  )
}
