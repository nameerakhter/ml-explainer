import { LessonSection } from '@/components/lesson/lesson-section'
import type { WithBasicProps } from '@/lib/utils'

type ExplainerSectionProps = WithBasicProps<
  React.PropsWithChildren<{
    id: string
    title: string
    level?: 'h2' | 'h3'
  }>
>

/** Legacy section. Same as `LessonSection` from `@/components/lesson`. */
export function ExplainerSection(props: ExplainerSectionProps) {
  return <LessonSection {...props} />
}
