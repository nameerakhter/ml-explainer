import { Link, type LinkProps } from '@tanstack/react-router'

import { getLesson } from '@/lib/curriculum'

/** Lesson slugs are flat routes. Lessons that are not built yet have no route, so the type is widened here. */
export function lessonPath(slug: string) {
  return `/${slug}` as LinkProps['to']
}

type LessonLinkProps = React.PropsWithChildren<{
  slug: string
}>

/**
 * Link to another lesson by slug. If that lesson is not live yet, it renders plain text
 * with a "coming soon" hint, so pages never link to a missing route.
 */
export function LessonLink({ slug, children }: LessonLinkProps) {
  const lesson = getLesson(slug)
  const label = children ?? lesson?.title ?? slug

  if (lesson?.status !== 'live') {
    return (
      <span className="text-foreground font-medium" title="Lesson coming soon">
        {label}
        <span className="text-muted-foreground text-xs font-normal"> (lesson coming soon)</span>
      </span>
    )
  }

  return (
    <Link to={lessonPath(slug)} className="text-primary font-medium hover:underline">
      {label}
    </Link>
  )
}
