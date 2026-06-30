import { cn, type WithBasicProps } from '@/lib/utils'

type InteractivePanelProps = WithBasicProps<
  React.PropsWithChildren<{
    title?: string
    description?: string
  }>
>

export function InteractivePanel({
  title,
  description,
  children,
  className,
  style,
}: InteractivePanelProps) {
  return (
    <div
      className={cn(
        'border-border bg-card overflow-hidden rounded-xl border shadow-sm',
        className,
      )}
      style={style}
    >
      {title || description ? (
        <div className="border-border border-b px-4 py-3 md:px-6">
          {title ? (
            <p className="text-foreground text-sm font-semibold">{title}</p>
          ) : null}
          {description ? (
            <p className="text-muted-foreground mt-0.5 text-xs">
              {description}
            </p>
          ) : null}
        </div>
      ) : null}
      <div className="p-4 md:p-6">{children}</div>
    </div>
  )
}
