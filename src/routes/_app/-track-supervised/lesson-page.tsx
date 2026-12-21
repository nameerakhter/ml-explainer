import { Link } from '@tanstack/react-router'

import { ExplainerArticle, ExplainerHero } from '@/components/ml-explainer'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { getLesson, getTrack } from '@/lib/curriculum'

type LessonPageProps = React.PropsWithChildren<{
  slug: string
  sections: { id: string; title: string }[]
}>

/**
 * Breadcrumb, hero and article frame for a Track 2 lesson, filled from the curriculum registry.
 * Stand-in for `LessonLayout` from docs/plan/ui-redesign.md.
 */
export function LessonPage({ slug, sections, children }: LessonPageProps) {
  const lesson = getLesson(slug)
  const track = lesson ? getTrack(lesson.trackId) : undefined
  const title = lesson?.title ?? slug

  return (
    <div className="m-0 w-full">
      <div className="border-border border-b px-6 py-3">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/">Home</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{title}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>
      <ExplainerHero
        eyebrow={track?.title ?? 'ML Explainer'}
        title={title}
        subtitle={lesson?.question ?? ''}
        author={lesson ? `${lesson.minutes} min read` : undefined}
      />
      <ExplainerArticle sections={sections}>{children}</ExplainerArticle>
    </div>
  )
}
