import { cn, type WithBasicProps } from '@/lib/utils'

type ExplainerHeroProps = WithBasicProps<{
  eyebrow?: string
  title: string
  subtitle: string
  author?: string
  date?: string
}>

/**
 * Legacy hero. New lessons should use `LessonLayout`, which builds the hero
 * from the registry (track, question, minutes, prerequisites).
 */
export function ExplainerHero({
  eyebrow = 'ML Explainer',
  title,
  subtitle,
  author,
  date,
  className,
  style,
}: ExplainerHeroProps) {
  return (
    <header className={cn('border-b bg-paper', className)} style={style}>
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 py-12 sm:px-6 md:py-20 xl:grid xl:grid-cols-[13rem_minmax(0,1fr)] xl:gap-14 xl:px-8">
        <div className="hidden xl:block" />
        <div className="flex max-w-216 flex-col gap-5">
          <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">
            {eyebrow}
          </p>
          <h1 className="font-display text-4xl leading-[1.05] font-semibold tracking-tight sm:text-5xl md:text-6xl">
            {title}
          </h1>
          <p className="max-w-[40ch] font-display text-xl/snug text-muted-foreground italic md:text-2xl/snug">
            {subtitle}
          </p>
          {author || date ? (
            <p className="text-sm text-muted-foreground">
              {author}
              {author && date ? ' · ' : ''}
              {date}
            </p>
          ) : null}
        </div>
      </div>
    </header>
  )
}
