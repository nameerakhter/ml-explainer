import { useId, useState } from 'react'

import { DATA_PRIOR, MODEL, tokens, WORDS_BY_SPAMMINESS } from './model'

import { Playground, Readout, TryThis, Value } from '@/components/lesson'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ParamSlider } from '@/components/viz'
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
    <Playground
      title="Score an email"
      description="Each known word multiplies the odds of spam up or down. Words the model never saw are skipped."
      onReset={() => {
        setText('Claim your free prize now')
        setPrior(DATA_PRIOR)
        setSmoothing(true)
      }}
      readout={
        <Readout>
          <p>
            {words.length === 0 ? (
              'Type an email above.'
            ) : p === null ? (
              'Without smoothing, this email has a word that never appeared in spam and another that never appeared in normal email. Both chances are 0, so the model cannot decide at all.'
            ) : known.length === 0 ? (
              'None of these words appeared in the training emails, so they are all skipped and the chance stays at the prior.'
            ) : (
              <>
                Starting from <Value>{percent(prior)}</Value> spam, the {known.length} known{' '}
                {known.length === 1 ? 'word moves' : 'words move'} the chance to <Value>{percent(p)}</Value>, so this email
                goes to the <strong>{p >= 0.5 ? 'spam folder' : 'inbox'}</strong>.
                {strongest ? ` The strongest clue is “${strongest.word}” (${ratioText(strongest)}).` : ''}
                {sawZero ? ' Without smoothing, one word that never appeared in a class decides everything on its own.' : ''}
              </>
            )}
          </p>
        </Readout>
      }
      controls={
        <>
          <ParamSlider
            label="Share of all email that is spam (prior)"
            description="What you believe before reading a single word."
            value={prior}
            min={0.05}
            max={0.95}
            step={0.05}
            onChange={setPrior}
            format={(v) => `${Math.round(v * 100)}%`}
            valueText={(v) => `${Math.round(v * 100)} percent of email is spam`}
          />
          <div className="flex items-center gap-2 self-end pb-1">
            <Checkbox id="nb-smoothing" checked={smoothing} onCheckedChange={(c) => setSmoothing(c === true)} />
            <Label htmlFor="nb-smoothing" className="text-sm">
              Smoothing (+1 to every count)
            </Label>
          </div>
        </>
      }
      footer={
        <>
          <TryThis done={hasFree && p !== null && p < 0.5}>Write an email that contains “free” but still lands in the inbox.</TryThis>
          <TryThis done={sawZero}>Turn smoothing off and use a word that never appears in normal email (like “claim” or “click”).</TryThis>
          <TryThis done={prior < DATA_PRIOR && p !== null && p < 0.5 && words.includes('win') && words.includes('money')}>
            Score “Win money”, then lower the prior until it moves to the inbox.
          </TryThis>
        </>
      }
    >
      <div className="flex min-w-0 flex-col gap-5">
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
            <summary className="cursor-pointer text-xs text-muted-foreground">Add a known word</summary>
            <div className="mt-2 flex flex-wrap gap-1">
              {WORDS_BY_SPAMMINESS.map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setText((t) => `${t.trim()} ${w}`.trim())}
                  className="cursor-pointer rounded-full border border-border px-2 py-0.5 font-mono text-xs hover:bg-muted"
                >
                  + {w}
                </button>
              ))}
            </div>
          </details>
        </div>

        <div className="grid gap-1.5" role="group" aria-label="Evidence for each word">
          <LedgerRow label="Start (prior)" detail={`${percent(prior)} spam`} logRatio={Math.log(prior / (1 - prior))} />
          {known.map((e, i) => (
            <LedgerRow key={`${e.word}-${i}`} label={e.word} detail={ratioText(e)} logRatio={Math.log(e.ratio)} />
          ))}
          {unknown.length > 0 ? (
            <p className="font-mono text-xs text-muted-foreground">
              skipped (never seen in training): {unknown.map((e) => e.word).join(', ')}
            </p>
          ) : null}
        </div>

        <div className="grid gap-1">
          <div className="flex items-baseline justify-between text-sm">
            <span className="font-medium">Chance of spam</span>
            <span className="tabular text-lg font-semibold">{p === null ? 'undefined' : percent(p)}</span>
          </div>
          <div className="relative h-3 overflow-hidden rounded-full bg-viz-class-a/30" aria-hidden="true">
            <div className="absolute inset-y-0 left-0 bg-viz-class-b" style={{ width: `${(p ?? 0) * 100}%` }} />
            <div className="absolute inset-y-0 left-1/2 w-0.5 bg-foreground" />
          </div>
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>● inbox</span>
            <span>50%</span>
            <span>spam folder ▲</span>
          </div>
        </div>
      </div>
    </Playground>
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
          className={cn('absolute inset-y-0 rounded-sm', towardSpam ? 'bg-viz-class-b left-1/2' : 'bg-viz-class-a right-1/2')}
          style={{ width: `${width}%` }}
        />
      </div>
      <span className={cn('font-mono tabular-nums', towardSpam ? 'text-viz-class-b' : 'text-viz-class-a')}>{detail}</span>
    </div>
  )
}
