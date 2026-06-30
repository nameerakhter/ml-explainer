import { cn, type WithBasicProps } from '@/lib/utils'

type ExplainerCalloutVariant = 'example' | 'analogy' | 'tip' | 'note'

type ExplainerCalloutProps = WithBasicProps<
  React.PropsWithChildren<{
    variant?: ExplainerCalloutVariant
    title: string
  }>
>

const VARIANT_STYLES: Record<
  ExplainerCalloutVariant,
  { border: string; badge: string; label: string }
> = {
  example: {
    border: 'border-primary/30 bg-primary/5',
    badge: 'bg-primary/10 text-primary',
    label: 'Real-world example',
  },
  analogy: {
    border: 'border-ml-accent/30 bg-ml-accent/5',
    badge: 'bg-ml-accent/10 text-ml-accent',
    label: 'Think of it like…',
  },
  tip: {
    border: 'border-ml-decision-boundary/30 bg-ml-decision-boundary/5',
    badge: 'bg-ml-decision-boundary/10 text-ml-decision-boundary',
    label: 'Key idea',
  },
  note: {
    border: 'border-border bg-muted/40',
    badge: 'bg-muted text-muted-foreground',
    label: 'Note',
  },
}

export function ExplainerCallout({
  variant = 'note',
  title,
  children,
  className,
  style,
}: ExplainerCalloutProps) {
  const styles = VARIANT_STYLES[variant]

  return (
    <aside
      className={cn(
        'rounded-xl border px-5 py-4',
        styles.border,
        className,
      )}
      style={style}
    >
      <p
        className={cn(
          'mb-2 inline-block rounded-md px-2 py-0.5 text-xs font-semibold tracking-wide uppercase',
          styles.badge,
        )}
      >
        {styles.label}
      </p>
      <p className="text-foreground mb-2 font-semibold">{title}</p>
      <div className="text-foreground/85 space-y-2 text-sm/relaxed md:text-base/relaxed">
        {children}
      </div>
    </aside>
  )
}
