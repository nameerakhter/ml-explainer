import { Link, type LinkProps } from '@tanstack/react-router'

import { getLesson } from '@/lib/curriculum'
import { cn } from '@/lib/utils'

type LessonLinkProps = Omit<LinkProps, 'to' | 'params' | 'children'> &
  Omit<React.ComponentProps<'a'>, 'href'> & {
    slug: string
  }

/**
 * Link to a lesson by slug. Lesson routes are flat (`/<slug>`), but they are added
 * by other threads, so the slug is checked at runtime against the registry, not by types.
 *
 * A lesson that is not `live` yet has no route. It renders as plain text marked
 * "coming soon" instead of a link that would land on a 404.
 */
export function LessonLink({ slug, children, className, ...props }: LessonLinkProps) {
  if (getLesson(slug)?.status !== 'live') {
    return (
      <span className={cn(className, 'cursor-default no-underline')} title="Coming soon">
        {children}
        <span className="sr-only"> (coming soon)</span>
      </span>
    )
  }
  return (
    <Link to={lessonPath(slug)} className={className} {...props}>
      {children}
    </Link>
  )
}

export function lessonPath(slug: string) {
  return `/${slug}` as LinkProps['to']
}
