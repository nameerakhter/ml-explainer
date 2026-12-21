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
  subtitle: string
  sections: { id: string; title: string }[]
}>

/** Page frame for one lesson in the generalization track: breadcrumb, hero, TOC + article. */
export function LessonPage({ slug, subtitle, sections, children }: LessonPageProps) {
  const lesson = getLesson(slug)
  const track = lesson ? getTrack(lesson.trackId) : undefined
  const number = track ? track.lessons.findIndex((item) => item.slug === slug) + 1 : 0
  const title = lesson?.title ?? slug
  return (
    <div className="m-0 w-full">
      <div className="border-border border-b px-4 py-3 md:px-6">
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
        className="px-4 py-12 md:px-12 md:py-20"
        eyebrow={track ? `${track.title} · Lesson ${number} of ${track.lessons.length}` : 'ML Explainer'}
        title={title}
        subtitle={`${lesson?.question ?? ''} ${subtitle}`.trim()}
        author={lesson ? `About ${lesson.minutes} minutes` : undefined}
      />
      <ExplainerArticle sections={sections} className="[&>div]:px-4 md:[&>div]:px-8">
        {children}
      </ExplainerArticle>
    </div>
  )
}
