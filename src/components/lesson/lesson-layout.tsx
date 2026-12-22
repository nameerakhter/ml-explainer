import { LessonBody } from './lesson-body'
import {
  LessonProvider,
  resolveLesson,
  SectionRegistryProvider,
  useRegisteredSections,
} from './lesson-context'
import { LessonHero } from './lesson-hero'
import { LessonNav } from './lesson-nav'
import { Recap } from './recap'

import { useMountEffect } from '@/hooks/use-mount-effect'
import { markLessonStarted } from '@/lib/progress'
import { invariant } from '@/lib/utils'

type LessonLayoutProps = React.PropsWithChildren<{
  /** Registry slug from `src/lib/curriculum.ts`. */
  slug: string
  /** Optional lead paragraph under the hero question. */
  intro?: React.ReactNode
  /** "You can now…" items for the recap at the end. */
  recap?: React.ReactNode[]
  /** Small print after the lesson nav (credits, sources). */
  credits?: React.ReactNode
}>

/**
 * Page frame for a lesson: hero from the registry, table of contents built from
 * `LessonSection`s, the content, recap with "Mark complete", and prev/next links.
 * Marks the lesson "in progress" when the page opens.
 */
export function LessonLayout({
  slug,
  intro,
  recap,
  credits,
  children,
}: LessonLayoutProps) {
  const resolved = resolveLesson(slug)
  invariant(
    resolved,
    `LessonLayout: unknown lesson slug "${slug}". Add it to src/lib/curriculum.ts.`,
  )

  return (
    <LessonProvider slug={slug}>
      <SectionRegistryProvider>
        <MarkStarted key={slug} slug={slug} />
        <article className="flex w-full flex-col bg-card dark:bg-background">
          <LessonHero
            lesson={resolved.lesson}
            track={resolved.track}
            intro={intro}
          />
          <RegisteredLessonBody
            after={
              <>
                <Recap items={recap} />
                <LessonNav />
                {credits ? (
                  <div className="border-t pt-6 text-sm/relaxed text-muted-foreground [&_a]:text-primary [&_a]:hover:underline">
                    {credits}
                  </div>
                ) : null}
              </>
            }
          >
            {children}
          </RegisteredLessonBody>
        </article>
      </SectionRegistryProvider>
    </LessonProvider>
  )
}

function RegisteredLessonBody({
  after,
  children,
}: React.PropsWithChildren<{ after: React.ReactNode }>) {
  const sections = useRegisteredSections()
  return (
    <LessonBody sections={sections} after={after}>
      {children}
    </LessonBody>
  )
}

function MarkStarted({ slug }: { slug: string }) {
  useMountEffect(() => markLessonStarted(slug))
  return null
}
