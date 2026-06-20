import 'katex/dist/katex.min.css'

import katex from 'katex'

import { cn } from '@/lib/utils'

type MathProps = {
  children: string
  block?: boolean
  className?: string
}

export function MathFormula({ children, block = false, className }: MathProps) {
  const html = katex.renderToString(children, {
    displayMode: block,
    throwOnError: false,
  })

  if (block) {
    return (
      <div
        className={cn(
          'my-4 overflow-x-auto rounded-lg bg-muted/50 px-4 py-3 text-center',
          className,
        )}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    )
  }

  return (
    <span
      className={cn('mx-0.5', className)}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
