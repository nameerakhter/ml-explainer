import { cn, type WithBasicProps } from '@/lib/utils'

type ExplainerArticleProps = WithBasicProps<
  React.PropsWithChildren<{
    sections: { id: string; title: string }[]
  }>
>

export function ExplainerArticle({
  sections,
  children,
  className,
  style,
}: ExplainerArticleProps) {
  return (
    <article className={cn('w-full', className)} style={style}>
      <div className="mx-auto flex max-w-6xl gap-8 px-6 md:px-8">
        <nav
          aria-label="Table of contents"
          className="hidden w-48 shrink-0 lg:block"
        >
          <div className="sticky top-20">
            <p className="text-muted-foreground mb-3 text-xs font-semibold tracking-wider uppercase">
              On this page
            </p>
            <ul className="space-y-2">
              {sections.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="text-muted-foreground hover:text-primary block text-sm transition-colors"
                  >
                    {section.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>
        <div className="min-w-0 flex-1 space-y-16 py-12">{children}</div>
      </div>
    </article>
  )
}
