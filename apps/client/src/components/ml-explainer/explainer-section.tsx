import { cn, type WithBasicProps } from '@/lib/utils'

type ExplainerSectionProps = WithBasicProps<
  React.PropsWithChildren<{
    id: string
    title: string
    level?: 'h2' | 'h3'
  }>
>

export function ExplainerSection({
  id,
  title,
  level = 'h2',
  children,
  className,
  style,
}: ExplainerSectionProps) {
  const Heading = level

  return (
    <section
      id={id}
      className={cn('scroll-mt-24', className)}
      style={style}
    >
      <Heading
        className={cn(
          'text-foreground mb-6 font-bold tracking-tight',
          level === 'h2' ? 'text-2xl md:text-3xl' : 'text-xl md:text-2xl',
        )}
      >
        {title}
      </Heading>
      <div className="text-foreground/90 space-y-4 text-base/relaxed  md:text-lg">
        {children}
      </div>
    </section>
  )
}
