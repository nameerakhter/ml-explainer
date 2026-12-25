import { getRouteApi } from '@tanstack/react-router'
import { Suspense, use } from 'react'

import './github-link.css'

import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const appRoute = getRouteApi('/_app')

const COUNT_FORMAT = new Intl.NumberFormat('en', {
  notation: 'compact',
  maximumFractionDigits: 1,
})

type GitHubLinkProps = React.PropsWithChildren<{ className?: string }>

/** Opens the repository, where visitors can star it. GitHub has no direct "star" URL. */
export default function GitHubLink({ className, children }: GitHubLinkProps) {
  return (
    <a
      href="https://github.com/nameerakhter/ml-explainer"
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        buttonVariants({ variant: 'outline', size: 'lg' }),
        'github-link h-11 min-w-11 gap-2 border-input bg-card px-3',
        className,
      )}
    >
      <GitHubMark />
      <span>{children}</span>
      <StarBurst />
      <Suspense>
        <StarCount />
      </Suspense>
    </a>
  )
}

/** Hidden until the repository has a star, and when GitHub does not answer. */
function StarCount() {
  const { starCount } = appRoute.useLoaderData()
  const count = use(starCount)
  if (!count) return null
  return (
    <span className="tabular animate-in duration-500 fade-in slide-in-from-bottom-2">
      {COUNT_FORMAT.format(count)}
      <span className="sr-only"> {count === 1 ? 'star' : 'stars'}</span>
    </span>
  )
}

function StarBurst() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="github-star">
      <g
        className="github-star-sparks"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      >
        {[36, 108, 180, 252, 324].map((angle) => (
          <path key={angle} d="M12 1v-3" transform={`rotate(${angle} 12 12)`} />
        ))}
      </g>
      <path
        className="github-star-shape"
        fill="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
        d="M12 2l2.35 6.76 7.16.15-5.7 4.33 2.07 6.85L12 16l-5.88 4.09 2.07-6.85-5.7-4.33 7.16-.15z"
      />
    </svg>
  )
}

/** Lucide no longer ships brand icons. */
function GitHubMark() {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8" />
    </svg>
  )
}
