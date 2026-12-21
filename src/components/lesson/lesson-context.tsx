import {
  createContext,
  useContext,
  useLayoutEffect,
  useState,
  useSyncExternalStore,
} from 'react'

import { getLesson, getTrack, type Lesson, type Track } from '@/lib/curriculum'

export type TocSection = { id: string; title: string }

/* ---------- Current lesson ---------- */

type LessonContextValue = {
  lesson: Lesson & { trackId: string }
  track: Track
}

const LessonContext = createContext<LessonContextValue | null>(null)

export function LessonProvider({
  slug,
  children,
}: React.PropsWithChildren<{ slug: string }>) {
  const value = resolveLesson(slug)
  return <LessonContext value={value}>{children}</LessonContext>
}

/** The lesson the component is rendered in, or `null` outside `LessonLayout`. */
export function useCurrentLesson() {
  return useContext(LessonContext)
}

export function resolveLesson(slug: string): LessonContextValue | null {
  const lesson = getLesson(slug)
  const track = lesson ? getTrack(lesson.trackId) : undefined
  return lesson && track ? { lesson, track } : null
}

/* ---------- Section registry (feeds the table of contents) ---------- */

type SectionRegistry = {
  register: (section: TocSection) => () => void
  subscribe: (listener: () => void) => () => void
  getSnapshot: () => TocSection[]
}

const SectionRegistryContext = createContext<SectionRegistry | null>(null)

export function SectionRegistryProvider({ children }: React.PropsWithChildren) {
  const [registry] = useState(createSectionRegistry)
  return (
    <SectionRegistryContext value={registry}>{children}</SectionRegistryContext>
  )
}

/** Sections registered by `LessonSection`, in page order. */
export function useRegisteredSections() {
  const registry = useContext(SectionRegistryContext)
  return useSyncExternalStore(
    registry?.subscribe ?? noopSubscribe,
    registry?.getSnapshot ?? emptySnapshot,
    emptySnapshot,
  )
}

/** Adds a section to the nearest table of contents. No-op outside a lesson. */
export function useRegisterSection(section: TocSection | null) {
  const registry = useContext(SectionRegistryContext)
  const id = section?.id
  const title = section?.title

  useLayoutEffect(() => {
    if (!registry || !id || !title) return
    return registry.register({ id, title })
  }, [registry, id, title])
}

function createSectionRegistry(): SectionRegistry {
  const sections = new Map<string, TocSection>()
  const listeners = new Set<() => void>()
  let snapshot: TocSection[] = []

  const update = () => {
    snapshot = [...sections.values()].sort(byDocumentOrder)
    listeners.forEach((listener) => listener())
  }

  return {
    register(section) {
      sections.set(section.id, section)
      update()
      return () => {
        sections.delete(section.id)
        update()
      }
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    getSnapshot: () => snapshot,
  }
}

function byDocumentOrder(a: TocSection, b: TocSection) {
  const first = document.getElementById(a.id)
  const second = document.getElementById(b.id)
  if (!first || !second) return 0
  return first.compareDocumentPosition(second) &
    Node.DOCUMENT_POSITION_FOLLOWING
    ? -1
    : 1
}

const EMPTY: TocSection[] = []
function emptySnapshot() {
  return EMPTY
}
function noopSubscribe() {
  return () => {}
}
