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
import { invariant } from '@/lib/utils'

type LessonPageProps = React.PropsWithChildren<{
  slug: string
  sections: { id: string; title: string }[]
}>

/**
 * Page frame for a "Start here" lesson: breadcrumb, hero from the curriculum registry,
 * and the article with its table of contents. Temporary until `LessonLayout` lands.
 */
export function LessonPage({ slug, sections, children }: LessonPageProps) {
  const lesson = getLesson(slug)
  invariant(lesson, `Unknown lesson: ${slug}`)
  const track = getTrack(lesson.trackId)
  invariant(track, `Unknown track: ${lesson.trackId}`)
  const number = track.lessons.findIndex((item) => item.slug === slug) + 1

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
            <BreadcrumbItem className="hidden sm:inline-flex">Start here</BreadcrumbItem>
            <BreadcrumbSeparator className="hidden sm:inline-flex" />
            <BreadcrumbItem>
              <BreadcrumbPage>{lesson.title}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <ExplainerHero
        eyebrow={`${track.title.split(':')[0]} · Lesson ${number} of ${track.lessons.length}`}
        title={lesson.title}
        subtitle={lesson.question}
        date={`About ${lesson.minutes} minutes`}
        className="px-4 py-12 md:px-12 md:py-20"
      />

      <ExplainerArticle sections={sections} className="[&>div]:px-4 md:[&>div]:px-8">
        {children}
      </ExplainerArticle>
    </div>
  )
}
