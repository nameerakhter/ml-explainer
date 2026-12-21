import { useState } from 'react'

import { MODEL, tokens, WORDS_BY_SPAMMINESS } from './model'

import { Playground, Readout, TryThis, Value } from '@/components/lesson'
import { EMAILS } from '@/lib/ml/datasets/emails'
import { cn } from '@/lib/utils'

/** Pick a word and see where it shows up in the training emails. */
export default function WordCounter() {
  const [word, setWord] = useState('claim')
  // The starting word is spam-only, so only count a goal after the reader picks a word.
  const [picked, setPicked] = useState(false)
  const spamCount = MODEL.spamCounts.get(word) ?? 0
  const hamCount = MODEL.hamCounts.get(word) ?? 0

  return (
    <Playground
      title="Count the words"
      description={`${MODEL.spamDocs} spam emails and ${MODEL.hamDocs} normal emails. Pick a word to find it.`}
      onReset={() => {
        setWord('claim')
        setPicked(false)
      }}
      readout={
        <Readout>
          <p>
            “<strong>{word}</strong>” appears <Value>{spamCount}</Value>{' '}
            {spamCount === 1 ? 'time' : 'times'} among the {MODEL.spamTotal}{' '}
            words of spam ({Math.round((spamCount / MODEL.spamTotal) * 100)}%)
            and <Value>{hamCount}</Value> {hamCount === 1 ? 'time' : 'times'}{' '}
            among the {MODEL.hamTotal} words of normal email (
            {Math.round((hamCount / MODEL.hamTotal) * 100)}%).{' '}
            {hamCount === 0
              ? 'It never appears in normal email, so by plain counting it would prove spam. Keep that in mind.'
              : spamCount === 0
                ? 'It never appears in spam.'
                : spamCount / MODEL.spamTotal > hamCount / MODEL.hamTotal
                  ? 'It is more common in spam, but normal email uses it too.'
                  : 'It is more common in normal email.'}
          </p>
        </Readout>
      }
      footer={
        <>
          <TryThis done={spamCount > 0 && hamCount > 0}>
            Find a word that appears in both spam and normal email.
          </TryThis>
          <TryThis done={picked && hamCount === 0}>
            Find a word that never appears in normal email.
          </TryThis>
          <p className="text-xs text-muted-foreground">
            We skip tiny common words like “the”, “to” and “you”, so the list
            stays short.
          </p>
        </>
      }
    >
      <div className="flex min-w-0 flex-col gap-5">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Words">
          {WORDS_BY_SPAMMINESS.map((w) => (
            <button
              key={w}
              type="button"
              aria-pressed={w === word}
              onClick={() => {
                setWord(w)
                setPicked(true)
              }}
              className={cn(
                'cursor-pointer rounded-full border border-border px-2.5 py-0.5 font-mono text-xs hover:bg-muted',
                w === word &&
                  'border-primary bg-primary text-primary-foreground hover:bg-primary',
              )}
            >
              {w}
            </button>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <EmailColumn title="Spam" spam word={word} />
          <EmailColumn title="Normal email" spam={false} word={word} />
        </div>
      </div>
    </Playground>
  )
}

function EmailColumn({
  title,
  spam,
  word,
}: {
  title: string
  spam: boolean
  word: string
}) {
  const emails = EMAILS.filter((e) => e.spam === spam)
  return (
    <div>
      <p
        className={cn(
          'mb-2 text-sm font-semibold',
          spam ? 'text-viz-class-b' : 'text-viz-class-a',
        )}
      >
        {spam ? '▲' : '●'} {title}
      </p>
      <ul className="space-y-1 text-sm">
        {emails.map((email) => {
          const hit = tokens(email.text).includes(word)
          return (
            <li
              key={email.text}
              className={cn(
                'border-border rounded-md border px-2.5 py-1',
                hit ? 'bg-primary/10 border-primary/50' : 'opacity-70',
              )}
            >
              {email.text.split(/(\s+)/).map((part, i) => {
                const isWord =
                  part.toLowerCase().replace(/[^a-z']/g, '') === word
                return isWord ? (
                  <mark
                    key={i}
                    className="bg-primary text-primary-foreground rounded-sm px-0.5 font-semibold"
                  >
                    {part}
                  </mark>
                ) : (
                  <span key={i}>{part}</span>
                )
              })}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
