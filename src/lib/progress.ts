/**
 * Reader progress, stored in localStorage.
 *
 * Every read and write is wrapped in try/catch, so private mode, a full disk
 * or blocked storage never breaks the page: progress then lives in memory only.
 * Components read it with `useProgress()` / `useLessonProgress(slug)`.
 */
import { useSyncExternalStore } from 'react'

import { ALL_LESSONS, type Lesson } from '@/lib/curriculum'

export type LessonProgressStatus = 'not-started' | 'in-progress' | 'done'

type StoredLesson = {
  status: Exclude<LessonProgressStatus, 'not-started'>
  updatedAt: number
}

export type ProgressState = {
  version: 1
  lessons: Record<string, StoredLesson>
  /** Slug of the lesson the reader opened most recently. */
  lastVisited?: string
}

const STORAGE_KEY = 'ml-explainer:progress'
const EMPTY: ProgressState = { version: 1, lessons: {} }

const listeners = new Set<() => void>()
let state: ProgressState = readFromStorage()

export function useProgress(): ProgressState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}

export function useLessonProgress(slug: string): LessonProgressStatus {
  const progress = useProgress()
  return getLessonStatus(progress, slug)
}

export function getLessonStatus(
  progress: ProgressState,
  slug: string,
): LessonProgressStatus {
  return progress.lessons[slug]?.status ?? 'not-started'
}

/** Marks a lesson as started. A lesson that is already done stays done. */
export function markLessonStarted(slug: string) {
  const current = state.lessons[slug]
  const lessons =
    current?.status === 'done'
      ? state.lessons
      : {
          ...state.lessons,
          [slug]: { status: 'in-progress' as const, updatedAt: Date.now() },
        }
  setState({ ...state, lessons, lastVisited: slug })
}

export function markLessonComplete(slug: string) {
  setState({
    ...state,
    lessons: {
      ...state.lessons,
      [slug]: { status: 'done', updatedAt: Date.now() },
    },
  })
}

/** Moves a completed lesson back to "in progress". */
export function markLessonIncomplete(slug: string) {
  setState({
    ...state,
    lessons: {
      ...state.lessons,
      [slug]: { status: 'in-progress', updatedAt: Date.now() },
    },
  })
}

export function resetProgress() {
  setState(EMPTY)
}

/**
 * The lesson a "Continue" button should open:
 * the last visited unfinished lesson, else the first live lesson not done yet.
 * Returns `undefined` when the reader has no progress at all.
 */
export function getContinueLesson(progress: ProgressState): Lesson | undefined {
  const touched = Object.keys(progress.lessons).length > 0
  if (!touched) return undefined

  const last = progress.lastVisited
    ? ALL_LESSONS.find((lesson) => lesson.slug === progress.lastVisited)
    : undefined
  if (
    last &&
    last.status === 'live' &&
    getLessonStatus(progress, last.slug) !== 'done'
  ) {
    return last
  }

  return ALL_LESSONS.find(
    (lesson) =>
      lesson.status === 'live' &&
      getLessonStatus(progress, lesson.slug) !== 'done',
  )
}

export function countCompleted(progress: ProgressState, slugs: string[]) {
  return slugs.filter((slug) => getLessonStatus(progress, slug) === 'done')
    .length
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return
    state = readFromStorage()
    listener()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

function getSnapshot() {
  return state
}

function getServerSnapshot() {
  return EMPTY
}

function setState(next: ProgressState) {
  state = next
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Storage is unavailable; keep progress in memory for this visit.
  }
  listeners.forEach((listener) => listener())
}

function readFromStorage(): ProgressState {
  try {
    if (typeof window === 'undefined') return EMPTY
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return EMPTY
    const parsed = JSON.parse(raw) as Partial<ProgressState>
    if (
      parsed.version !== 1 ||
      typeof parsed.lessons !== 'object' ||
      !parsed.lessons
    ) {
      return EMPTY
    }
    return {
      version: 1,
      lessons: parsed.lessons,
      lastVisited:
        typeof parsed.lastVisited === 'string' ? parsed.lastVisited : undefined,
    }
  } catch {
    return EMPTY
  }
}
