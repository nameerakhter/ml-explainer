import { Link } from '@tanstack/react-router'

type RoutePath = NonNullable<React.ComponentProps<typeof Link>['to']>

/**
 * Path of a lesson by slug. Slugs come from the curriculum registry at runtime,
 * so the route type is asserted here in one place.
 */
export function lessonPath(slug: string) {
  return `/${slug}` as RoutePath
}

/** Link to another lesson by slug, styled for prose. */
export function LessonLink({ to, children }: React.PropsWithChildren<{ to: string }>) {
  return (
    <Link to={lessonPath(to)} className="text-primary font-medium underline-offset-4 hover:underline">
      {children}
    </Link>
  )
}
