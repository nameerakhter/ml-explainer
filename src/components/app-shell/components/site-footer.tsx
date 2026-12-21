import { Link } from '@tanstack/react-router'

import { Logo } from '@/components/ui/logo'

type SiteFooterProps = {
  onOpenLessons: () => void
}

export default function SiteFooter({ onOpenLessons }: SiteFooterProps) {
  return (
    <footer className="border-t bg-paper">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 text-sm sm:px-6 md:grid-cols-[1.4fr_1fr_1fr] xl:px-8">
        <div className="flex flex-col gap-3">
          <p className="flex items-center gap-2 font-display text-lg font-semibold">
            <Logo className="size-6 text-primary" aria-hidden="true" />
            ML Explainer
          </p>
          <p className="max-w-[44ch] leading-relaxed text-muted-foreground">
            Built for beginners. Learn machine learning by reading short
            lessons, playing with live models and checking yourself. No sign-up;
            progress stays in your browser.
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-col gap-2">
          <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            Learn
          </p>
          <button
            type="button"
            onClick={onOpenLessons}
            className="w-fit text-left hover:text-primary"
          >
            All lessons
          </button>
          <Link to="/glossary" className="w-fit hover:text-primary">
            Glossary
          </Link>
          <a
            href="https://github.com/nameerakhter/ml-explainer"
            target="_blank"
            rel="noopener noreferrer"
            className="w-fit hover:text-primary"
          >
            Source on GitHub
          </a>
        </nav>
        <div className="flex flex-col gap-2 text-muted-foreground">
          <p className="text-xs font-semibold tracking-wider uppercase">
            Inspired by
          </p>
          <a
            href="https://mlu-explain.github.io/"
            target="_blank"
            rel="noopener noreferrer"
            className="w-fit hover:text-primary"
          >
            MLU-Explain
          </a>
          <a
            href="https://poloclub.github.io/transformer-explainer/"
            target="_blank"
            rel="noopener noreferrer"
            className="w-fit hover:text-primary"
          >
            Transformer Explainer
          </a>
          <a
            href="https://www.nn-visual.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="w-fit hover:text-primary"
          >
            nn-visual
          </a>
        </div>
      </div>
    </footer>
  )
}
