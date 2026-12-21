import { LessonLink } from '@/components/lesson'
import { getLesson } from '@/lib/curriculum'

/**
 * Link to a lesson that may not be built yet. Live lessons get a real link;
 * the others render as plain text with a "coming soon" hint, so the page never links to a 404.
 */
export function LessonRef({
  slug,
  children,
}: React.PropsWithChildren<{ slug: string }>) {
  const lesson = getLesson(slug)
  const label = children ?? lesson?.title ?? slug
  if (!lesson || lesson.status !== 'live') {
    return (
      <span
        className="underline decoration-muted-foreground/60 decoration-dotted underline-offset-4"
        title="This lesson is coming soon"
      >
        {label}
      </span>
    )
  }
  return (
    <LessonLink
      slug={slug}
      className="font-medium text-primary underline-offset-4 hover:underline"
    >
      {label}
    </LessonLink>
  )
}
