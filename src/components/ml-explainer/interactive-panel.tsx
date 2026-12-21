import { Playground } from '@/components/lesson/playground'
import type { WithBasicProps } from '@/lib/utils'

type InteractivePanelProps = WithBasicProps<
  React.PropsWithChildren<{
    title?: string
    description?: string
  }>
>

/**
 * Legacy widget frame. New lessons should use `Playground` from `@/components/lesson`,
 * which adds legend, readout, controls and goal slots.
 */
export function InteractivePanel({
  title,
  description,
  children,
  className,
  style,
}: InteractivePanelProps) {
  return (
    <Playground
      title={title}
      description={description}
      className={className}
      style={style}
    >
      {children}
    </Playground>
  )
}
