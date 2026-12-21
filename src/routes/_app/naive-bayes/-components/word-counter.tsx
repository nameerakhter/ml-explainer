import { useState } from 'react'

import { Readout, TryThis, TryThisList } from '../../-track-supervised'

import { MODEL, tokens, WORDS_BY_SPAMMINESS } from './model'

import { InteractivePanel } from '@/components/ml-explainer'
import { EMAILS } from '@/lib/ml/datasets/emails'
import { cn } from '@/lib/utils'

/** Pick a word and see where it shows up in the training emails. */
export default function WordCounter() {
  const [word, setWord] = useState('free')
  const spamCount = MODEL.spamCounts.get(word) ?? 0
  const hamCount = MODEL.hamCounts.get(word) ?? 0

  return (
    <InteractivePanel
      title="Count the words"
      description={`${MODEL.spamDocs} spam emails and ${MODEL.hamDocs} normal emails. Pick a word to find it.`}
    >
      <div className="grid gap-5">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Words">
          {WORDS_BY_SPAMMINESS.map((w) => (
            <button
              key={w}
              type="button"
              aria-pressed={w === word}
              onClick={() => setWord(w)}
              className={cn(
                'border-border hover:bg-muted cursor-pointer rounded-full border px-2.5 py-0.5 font-mono text-xs',
                w === word && 'border-primary bg-primary text-primary-foreground hover:bg-primary',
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

        <Readout>
          “<strong>{word}</strong>” appears <strong>{spamCount}</strong> {spamCount === 1 ? 'time' : 'times'} among the{' '}
          {MODEL.spamTotal} words of spam ({Math.round((spamCount / MODEL.spamTotal) * 100)}%) and <strong>{hamCount}</strong>{' '}
          {hamCount === 1 ? 'time' : 'times'} among the {MODEL.hamTotal} words of normal email (
          {Math.round((hamCount / MODEL.hamTotal) * 100)}%).{' '}
          {hamCount === 0
            ? 'It never appears in normal email, so by plain counting it would prove spam. Keep that in mind.'
            : spamCount === 0
              ? 'It never appears in spam.'
              : spamCount / MODEL.spamTotal > hamCount / MODEL.hamTotal
                ? 'It is more common in spam, but normal email uses it too.'
                : 'It is more common in normal email.'}
        </Readout>

        <TryThisList>
          <TryThis done={spamCount > 0 && hamCount > 0}>Find a word that appears in both spam and normal email.</TryThis>
          <TryThis done={hamCount === 0}>Find a word that never appears in normal email.</TryThis>
        </TryThisList>
        <p className="text-muted-foreground text-xs">
          We skip tiny common words like “the”, “to” and “you”, so the list stays short.
        </p>
      </div>
    </InteractivePanel>
  )
}

function EmailColumn({ title, spam, word }: { title: string; spam: boolean; word: string }) {
  const emails = EMAILS.filter((e) => e.spam === spam)
  return (
    <div>
      <p className={cn('mb-2 text-sm font-semibold', spam ? 'text-ml-class-1' : 'text-ml-class-0')}>
        {spam ? '▲' : '●'} {title}
      </p>
      <ul className="space-y-1 text-sm">
        {emails.map((email) => {
          const hit = tokens(email.text).includes(word)
          return (
            <li
              key={email.text}
              className={cn('border-border rounded-md border px-2.5 py-1', hit ? 'bg-primary/10 border-primary/50' : 'opacity-70')}
            >
              {email.text.split(/(\s+)/).map((part, i) => {
                const isWord = part.toLowerCase().replace(/[^a-z']/g, '') === word
                return isWord ? (
                  <mark key={i} className="bg-primary text-primary-foreground rounded-sm px-0.5 font-semibold">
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
