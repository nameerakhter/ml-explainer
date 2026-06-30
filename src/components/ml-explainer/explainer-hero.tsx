import { cn, type WithBasicProps } from '@/lib/utils'

type ExplainerHeroProps = WithBasicProps<{
  eyebrow?: string
  title: string
  subtitle: string
  author?: string
  date?: string
}>

export function ExplainerHero({
  eyebrow = 'ML EXPLAINER',
  title,
  subtitle,
  author,
  date,
  className,
  style,
}: ExplainerHeroProps) {
  return (
    <header
      className={cn(
        'border-b border-border/60 bg-linear-to-br from-primary/5 via-background to-chart-2/5 px-6 py-16 md:px-12 md:py-24',
        className,
      )}
      style={style}
    >
      <div className="mx-auto max-w-3xl">
        <p className="text-primary mb-4 text-xs font-semibold tracking-[0.2em] uppercase">
          {eyebrow}
        </p>
        <h1 className="text-foreground mb-4 text-4xl font-bold tracking-tight md:text-5xl lg:text-6xl">
          {title}
        </h1>
        <p className="text-muted-foreground text-lg/relaxed  md:text-xl">
          {subtitle}
        </p>
        {author || date ? (
          <p className="text-muted-foreground mt-6 text-sm">
            {author}
            {author && date ? ', ' : ''}
            {date}
          </p>
        ) : null}
      </div>
    </header>
  )
}
