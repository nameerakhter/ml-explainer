import { Link, type LinkProps } from '@tanstack/react-router'

import { getLesson } from '@/lib/curriculum'
import { cn, type WithBasicProps } from '@/lib/utils'

type LessonLinkProps = WithBasicProps<
  React.PropsWithChildren<{
    slug: string
  }>
>

/** Link to another lesson by slug. Text defaults to the lesson title from the curriculum. */
export default function LessonLink({ slug, children, className, style }: LessonLinkProps) {
  const lesson = getLesson(slug)
  return (
    <Link
      to={`/${slug}` as LinkProps['to']}
      className={cn('text-primary font-medium underline-offset-4 hover:underline', className)}
      style={style}
    >
      {children ?? lesson?.title ?? slug}
    </Link>
  )
}
