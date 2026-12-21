import { useRouterState } from '@tanstack/react-router'

import { LessonBody } from '@/components/lesson/lesson-body'
import {
  LessonProvider,
  resolveLesson,
  useCurrentLesson,
} from '@/components/lesson/lesson-context'
import { LessonNav } from '@/components/lesson/lesson-nav'
import { Recap } from '@/components/lesson/recap'
import { useMountEffect } from '@/hooks/use-mount-effect'
import { markLessonStarted } from '@/lib/progress'
import { cn, type WithBasicProps } from '@/lib/utils'

type ExplainerArticleProps = WithBasicProps<
  React.PropsWithChildren<{
    sections: { id: string; title: string }[]
  }>
>

/**
 * Legacy article frame, now built on the lesson kit.
 * New lessons should use `LessonLayout` from `@/components/lesson`.
 * When the URL matches a lesson in the registry, it also tracks progress and
 * shows "Mark complete" and prev/next links.
 */
export function ExplainerArticle({
  sections,
  children,
  className,
  style,
}: ExplainerArticleProps) {
  const insideLessonLayout = useCurrentLesson() !== null
  const slug = useRouterState({
    select: (state) =>
      state.location.pathname.split('/').filter(Boolean)[0] ?? '',
  })
  const lesson = resolveLesson(slug)

  if (insideLessonLayout) {
    return (
      <div
        className={cn('flex flex-col gap-20 md:gap-24', className)}
        style={style}
      >
        {children}
      </div>
    )
  }

  const body = (
    <article className={cn('w-full', className)} style={style}>
      <LessonBody
        sections={sections}
        after={
          lesson ? (
            <>
              <Recap />
              <LessonNav />
            </>
          ) : undefined
        }
      >
        {children}
      </LessonBody>
    </article>
  )

  if (!lesson) return body

  return (
    <LessonProvider slug={lesson.lesson.slug}>
      <MarkStarted key={lesson.lesson.slug} slug={lesson.lesson.slug} />
      {body}
    </LessonProvider>
  )
}

function MarkStarted({ slug }: { slug: string }) {
  useMountEffect(() => markLessonStarted(slug))
  return null
}
