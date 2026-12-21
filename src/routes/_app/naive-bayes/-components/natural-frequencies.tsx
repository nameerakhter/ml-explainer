import { ExplainerDiagram } from '@/components/ml-explainer'

const TOTAL = 100
const SPAM = 40
const SPAM_WITH_WORD = 20
const HAM_WITH_WORD = 3

/** Bayes' rule with counts: 100 emails, split by class, then by whether they contain "prize". */
export default function NaturalFrequencies() {
  const withWord = SPAM_WITH_WORD + HAM_WITH_WORD
  return (
    <ExplainerDiagram
      title="Bayes’ rule, with counts instead of formulas"
      caption="An imagined inbox of 100 emails. Read it from top to bottom."
    >
      <div className="grid gap-3 text-center text-sm">
        <div className="bg-muted mx-auto rounded-lg px-4 py-2 font-medium">{TOTAL} emails</div>
        <div className="grid grid-cols-2 gap-3">
          <div className="border-ml-class-1/50 bg-ml-class-1/10 rounded-lg border px-3 py-2">
            <p className="font-semibold">▲ {SPAM} spam</p>
            <p className="text-muted-foreground text-xs">the prior: 40% of email is spam</p>
          </div>
          <div className="border-ml-class-0/50 bg-ml-class-0/10 rounded-lg border px-3 py-2">
            <p className="font-semibold">● {TOTAL - SPAM} normal</p>
            <p className="text-muted-foreground text-xs">60% is normal</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg border border-dashed px-3 py-2">
            <p className="font-semibold">{SPAM_WITH_WORD} contain “prize”</p>
            <p className="text-muted-foreground text-xs">half of all spam</p>
          </div>
          <div className="rounded-lg border border-dashed px-3 py-2">
            <p className="font-semibold">{HAM_WITH_WORD} contain “prize”</p>
            <p className="text-muted-foreground text-xs">5% of normal email</p>
          </div>
        </div>
        <div className="bg-primary/10 border-primary/40 mx-auto max-w-md rounded-lg border px-4 py-2">
          A new email contains “prize”. It is one of the {withWord} emails with that word, and {SPAM_WITH_WORD} of those are
          spam. So the chance it is spam is {SPAM_WITH_WORD}/{withWord} ≈{' '}
          <strong>{Math.round((SPAM_WITH_WORD / withWord) * 100)}%</strong>.
        </div>
      </div>
    </ExplainerDiagram>
  )
}
