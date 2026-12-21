import { useRegisterSection } from './lesson-context'

import { cn, type WithBasicProps } from '@/lib/utils'

type LessonSectionProps = WithBasicProps<
  React.PropsWithChildren<{
    /** Anchor id, used in the URL hash and the table of contents. */
    id: string
    title: string
    /** `h2` sections appear in the table of contents. `h3` are sub-sections. */
    level?: 'h2' | 'h3'
  }>
>

/** A titled lesson section. `h2` sections register themselves with the table of contents. */
export function LessonSection({
  id,
  title,
  level = 'h2',
  children,
  className,
  style,
}: LessonSectionProps) {
  useRegisterSection(level === 'h2' ? { id, title } : null)
  const Heading = level

  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className={cn('flex scroll-mt-28 flex-col gap-6', className)}
      style={style}
    >
      <Heading
        id={`${id}-heading`}
        className={cn(
          'group/heading font-display font-semibold tracking-tight',
          level === 'h2'
            ? 'text-3xl/tight md:text-4xl/tight'
            : 'text-2xl/tight md:text-[1.75rem]',
        )}
      >
        {title}
        <a
          href={`#${id}`}
          aria-label={`Link to section: ${title}`}
          className="ml-2 align-middle font-sans text-lg text-muted-foreground opacity-0 transition-opacity group-hover/heading:opacity-100 focus-visible:opacity-100"
        >
          #
        </a>
      </Heading>
      <div className="lesson-flow">{children}</div>
    </section>
  )
}
