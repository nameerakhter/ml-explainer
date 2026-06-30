import { cn, type WithBasicProps } from '@/lib/utils'

type ExplainerDiagramProps = WithBasicProps<
  React.PropsWithChildren<{
    title: string
    caption?: string
  }>
>

export function ExplainerDiagram({
  title,
  caption,
  children,
  className,
  style,
}: ExplainerDiagramProps) {
  return (
    <figure
      className={cn(
        'border-border bg-card overflow-hidden rounded-xl border shadow-sm',
        className,
      )}
      style={style}
    >
      <figcaption className="border-border border-b px-4 py-3 md:px-6">
        <p className="text-foreground text-sm font-semibold">{title}</p>
        {caption ? (
          <p className="text-muted-foreground mt-0.5 text-xs">{caption}</p>
        ) : null}
      </figcaption>
      <div className="p-4 md:p-6">{children}</div>
    </figure>
  )
}
