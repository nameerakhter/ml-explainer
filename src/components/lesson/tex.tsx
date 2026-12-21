import 'katex/dist/katex.min.css'

import katex from 'katex'

import { cn, type WithBasicProps } from '@/lib/utils'

type TexProps = WithBasicProps<{
  /** KaTeX source, e.g. `\\hat{y} = wx + b`. */
  children: string
  /** Display (centered, own line) instead of inline. */
  block?: boolean
}>

/** KaTeX math. Inline by default; `block` for a display equation. */
export function Tex({ children, block = false, className, style }: TexProps) {
  const html = katex.renderToString(children, {
    displayMode: block,
    throwOnError: false,
  })

  if (block) {
    return (
      <div
        className={cn(
          'overflow-x-auto rounded-lg border bg-paper p-4 text-center text-foreground contain-[inline-size]',
          className,
        )}
        style={style}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    )
  }

  return (
    <span
      className={cn('mx-0.5', className)}
      style={style}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
