import { Analogy, Example, KeyIdea, Note } from '@/components/lesson/callouts'
import type { WithBasicProps } from '@/lib/utils'

type ExplainerCalloutVariant = 'example' | 'analogy' | 'tip' | 'note'

type ExplainerCalloutProps = WithBasicProps<
  React.PropsWithChildren<{
    variant?: ExplainerCalloutVariant
    title: string
  }>
>

const CALLOUTS = {
  example: Example,
  analogy: Analogy,
  tip: KeyIdea,
  note: Note,
} as const

/**
 * Legacy callout. New lessons should use `Analogy`, `Note`, `Warning`,
 * `Example` or `KeyIdea` from `@/components/lesson`.
 */
export function ExplainerCallout({
  variant = 'note',
  ...props
}: ExplainerCalloutProps) {
  const Callout = CALLOUTS[variant]
  return <Callout {...props} />
}
