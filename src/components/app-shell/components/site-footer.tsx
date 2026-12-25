import { Link } from '@tanstack/react-router'

import GitHubLink from './github-link'

import { Logo } from '@/components/ui/logo'

type SiteFooterProps = {
  onOpenLessons: () => void
}

export default function SiteFooter({ onOpenLessons }: SiteFooterProps) {
  return (
    <footer className="bg-paper">
      <div aria-hidden="true" className="airmail h-2" />
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 text-sm sm:px-6 md:grid-cols-[1.4fr_1fr_1fr] xl:px-8">
        <div className="flex flex-col gap-3">
          <p className="flex items-center gap-3 font-display text-lg font-extrabold">
            <span className="border-2 border-dashed border-input bg-card p-1.5">
              <Logo className="size-6 text-primary" aria-hidden="true" />
            </span>
            ML Explainer
          </p>
          <p className="max-w-[44ch] leading-relaxed text-muted-foreground">
            Built for beginners. Learn machine learning by reading short
            lessons, playing with live models and checking yourself. No sign-up;
            progress stays in your browser.
          </p>
          <p className="max-w-[44ch] leading-relaxed">
            Free and open source. If it helped you, a star helps other learners
            find it.
          </p>
          <GitHubLink className="w-fit">Star on GitHub</GitHubLink>
        </div>
        <nav aria-label="Footer" className="flex flex-col">
          <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            Learn
          </p>
          <button
            type="button"
            onClick={onOpenLessons}
            className="flex min-h-11 w-fit items-center text-left hover:text-primary"
          >
            All lessons
          </button>
          <Link
            to="/glossary"
            className="flex min-h-11 w-fit items-center hover:text-primary"
          >
            Glossary
          </Link>
        </nav>
        <div className="flex flex-col text-muted-foreground">
          <p className="text-xs font-semibold tracking-wider uppercase">
            Inspired by
          </p>
          <a
            href="https://mlu-explain.github.io/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-11 w-fit items-center hover:text-primary"
          >
            MLU-Explain
          </a>
          <a
            href="https://poloclub.github.io/transformer-explainer/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-11 w-fit items-center hover:text-primary"
          >
            Transformer Explainer
          </a>
          <a
            href="https://www.nn-visual.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-11 w-fit items-center hover:text-primary"
          >
            nn-visual
          </a>
        </div>
      </div>
    </footer>
  )
}
