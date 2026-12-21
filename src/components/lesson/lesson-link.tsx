import { Link, type LinkProps } from '@tanstack/react-router'

type LessonLinkProps = Omit<LinkProps, 'to' | 'params'> &
  Omit<React.ComponentProps<'a'>, 'href'> & {
    slug: string
  }

/**
 * Link to a lesson by slug. Lesson routes are flat (`/<slug>`), but they are added
 * by other threads, so the slug is checked at runtime against the registry, not by types.
 */
export function LessonLink({ slug, ...props }: LessonLinkProps) {
  return <Link to={lessonPath(slug)} {...props} />
}

export function lessonPath(slug: string) {
  return `/${slug}` as LinkProps['to']
}
