import { useId, useState } from 'react'

import { ParamSlider, Readout, TryThis, TryThisList } from '../../-track-supervised'

import { DATA_PRIOR, MODEL, tokens, WORDS_BY_SPAMMINESS } from './model'

import { InteractivePanel } from '@/components/ml-explainer'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { classify, type WordEvidence } from '@/lib/ml/naive-bayes'
import { cn } from '@/lib/utils'

const EXAMPLES = ['Claim your free prize now', 'Free lunch on Friday?', 'Free report for the meeting', 'Win money']
/** ln(8): a word that makes spam 8× more (or less) likely fills half the bar. */
const BAR_SCALE = Math.log(8)

function percent(p: number) {
  if (p > 0.995 && p < 1) return '>99%'
  if (p < 0.005 && p > 0) return '<1%'
  return `${Math.round(p * 100)}%`
}

function ratioText(e: WordEvidence) {
  if (e.ratio === Infinity) return '× ∞'
  if (e.ratio === 0) return '× 0'
  return e.ratio >= 1 ? `× ${e.ratio.toFixed(1)} spam` : `× ${(1 / e.ratio).toFixed(1)} normal`
}

/** Type an email and watch each word push the odds toward spam or normal. */
export default function SpamScorer() {
  const [text, setText] = useState('Claim your free prize now')
  const [prior, setPrior] = useState(DATA_PRIOR)
  const [smoothing, setSmoothing] = useState(true)
  const inputId = useId()

  const words = tokens(text)
  const result = classify(MODEL, words, { alpha: smoothing ? 1 : 0, prior })
  const known = result.evidence.filter((e) => e.known)
  const unknown = result.evidence.filter((e) => !e.known)
  const p = result.posterior
  const hasFree = words.includes('free')
  const sawZero = !smoothing && known.some((e) => e.ratio === Infinity || e.ratio === 0)

  const strongest = [...known].sort((a, b) => Math.abs(Math.log(b.ratio)) - Math.abs(Math.log(a.ratio)))[0]

  return (
    <InteractivePanel
      title="Score an email"
      description="Each known word multiplies the odds of spam up or down. Words the model never saw are skipped."
    >
      <div className="grid gap-5">
        <div className="grid gap-2">
          <Label htmlFor={inputId}>Email text</Label>
          <Input id={inputId} value={text} onChange={(event) => setText(event.target.value)} placeholder="Type an email…" />
          <div className="flex flex-wrap gap-1.5">
            {EXAMPLES.map((example) => (
              <Button key={example} size="xs" variant="outline" onClick={() => setText(example)}>
                {example}
              </Button>
            ))}
          </div>
          <details className="text-sm">
            <summary className="text-muted-foreground cursor-pointer text-xs">Add a known word</summary>
            <div className="mt-2 flex flex-wrap gap-1">
              {WORDS_BY_SPAMMINESS.map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setText((t) => `${t.trim()} ${w}`.trim())}
                  className="border-border hover:bg-muted cursor-pointer rounded-full border px-2 py-0.5 font-mono text-xs"
                >
                  + {w}
                </button>
              ))}
            </div>
          </details>
        </div>

        <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
          <ParamSlider
            label="Share of all email that is spam (prior)"
            value={prior}
            min={0.05}
            max={0.95}
            step={0.05}
            onChange={setPrior}
            display={`${Math.round(prior * 100)}%`}
          />
          <div className="flex items-end gap-2 pb-1">
            <Checkbox id="nb-smoothing" checked={smoothing} onCheckedChange={(c) => setSmoothing(c === true)} />
            <Label htmlFor="nb-smoothing" className="text-sm">
              Smoothing (+1 to every count)
            </Label>
          </div>
        </div>

        <div className="grid gap-1.5" aria-label="Evidence for each word">
          <LedgerRow label="Start (prior)" detail={`${percent(prior)} spam`} logRatio={Math.log(prior / (1 - prior))} />
          {known.map((e, i) => (
            <LedgerRow key={`${e.word}-${i}`} label={e.word} detail={ratioText(e)} logRatio={Math.log(e.ratio)} />
          ))}
          {unknown.length > 0 ? (
            <p className="text-muted-foreground font-mono text-xs">
              skipped (never seen in training): {unknown.map((e) => e.word).join(', ')}
            </p>
          ) : null}
        </div>

        <div className="grid gap-1">
          <div className="flex items-baseline justify-between text-sm">
            <span className="font-medium">Chance of spam</span>
            <span className="font-mono text-lg font-semibold tabular-nums">{p === null ? 'undefined' : percent(p)}</span>
          </div>
          <div className="bg-ml-class-0/30 relative h-3 overflow-hidden rounded-full" aria-hidden>
            <div className="bg-ml-class-1 absolute inset-y-0 left-0" style={{ width: `${(p ?? 0) * 100}%` }} />
            <div className="bg-foreground absolute inset-y-0 left-1/2 w-0.5" />
          </div>
          <div className="text-muted-foreground flex justify-between text-xs">
            <span>● inbox</span>
            <span>50%</span>
            <span>spam folder ▲</span>
          </div>
        </div>

        <Readout>
          {words.length === 0 ? (
            'Type an email above.'
          ) : p === null ? (
            'Without smoothing, this email has a word that never appeared in spam and another that never appeared in normal email. Both chances are 0, so the model cannot decide at all.'
          ) : (
            <>
              Starting from <strong>{percent(prior)}</strong> spam, the {known.length} known{' '}
              {known.length === 1 ? 'word moves' : 'words move'} the chance to <strong>{percent(p)}</strong>, so this email
              goes to the <strong>{p >= 0.5 ? 'spam folder' : 'inbox'}</strong>.
              {strongest ? ` The strongest clue is “${strongest.word}” (${ratioText(strongest)}).` : ''}
              {sawZero ? ' Without smoothing, one unseen word decides everything on its own.' : ''}
            </>
          )}
        </Readout>

        <TryThisList>
          <TryThis done={hasFree && p !== null && p < 0.5}>Write an email that contains “free” but still lands in the inbox.</TryThis>
          <TryThis done={sawZero}>Turn smoothing off and use a word that never appears in normal email (like “click”).</TryThis>
          <TryThis done={prior < DATA_PRIOR && p !== null && p < 0.5 && words.includes('win') && words.includes('money')}>
            Score “Win money”, then lower the prior until it moves to the inbox.
          </TryThis>
        </TryThisList>
      </div>
    </InteractivePanel>
  )
}

function LedgerRow({ label, detail, logRatio }: { label: string; detail: string; logRatio: number }) {
  const width = Number.isFinite(logRatio) ? Math.min(1, Math.abs(logRatio) / BAR_SCALE) * 50 : 50
  const towardSpam = logRatio > 0
  return (
    <div className="grid grid-cols-[6.5rem_1fr_6.5rem] items-center gap-2 text-xs sm:grid-cols-[8rem_1fr_7.5rem]">
      <span className="truncate font-mono font-medium">{label}</span>
      <div className="bg-muted relative h-3 rounded-sm" aria-hidden>
        <div className="bg-border absolute inset-y-0 left-1/2 w-px" />
        <div
          className={cn('absolute inset-y-0 rounded-sm', towardSpam ? 'bg-ml-class-1 left-1/2' : 'bg-ml-class-0 right-1/2')}
          style={{ width: `${width}%` }}
        />
      </div>
      <span className={cn('font-mono tabular-nums', towardSpam ? 'text-ml-class-1' : 'text-ml-class-0')}>{detail}</span>
    </div>
  )
}
