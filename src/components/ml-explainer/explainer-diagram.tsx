import { Figure } from '@/components/lesson/figure'
import type { WithBasicProps } from '@/lib/utils'

type ExplainerDiagramProps = WithBasicProps<
  React.PropsWithChildren<{
    title: string
    caption?: string
  }>
>

/** Legacy diagram frame. New lessons should use `Figure` from `@/components/lesson`. */
export function ExplainerDiagram({
  title,
  caption,
  children,
  className,
  style,
}: ExplainerDiagramProps) {
  return (
    <Figure title={title} caption={caption} className={className} style={style}>
      {children}
    </Figure>
  )
}
