import { createFileRoute } from '@tanstack/react-router'

import {
  KeyTerm,
  LessonLink,
  LessonPage,
  MathReveal,
  QuickCheck,
  Recap,
} from '../-track-supervised'

import NaturalFrequencies from './-components/natural-frequencies'
import SpamScorer from './-components/spam-scorer'
import WordCounter from './-components/word-counter'

import { ExplainerCallout, ExplainerSection, MathFormula } from '@/components/ml-explainer'

const SECTIONS = [
  { id: 'question', title: 'Is this email spam?' },
  { id: 'bayes', title: 'Counting with Bayes' },
  { id: 'words', title: 'Learning from words' },
  { id: 'score', title: 'Scoring an email' },
  { id: 'naive', title: 'Why “naive”?' },
  { id: 'recap', title: 'Recap' },
]

export const Route = createFileRoute('/_app/naive-bayes/')({
  head: () => ({ meta: [{ title: 'Naive Bayes — ML Explainer' }] }),
  component: NaiveBayesPage,
})

function NaiveBayesPage() {
  return (
    <LessonPage slug="naive-bayes" sections={SECTIONS}>
      <ExplainerSection id="question" title="Is this email spam?">
        <p>
          An email arrives: “Claim your free prize now”. You know at once it is spam. But how? You did not
          check a rule. Words like “claim”, “free” and “prize” remind you of junk you have seen before.
          Each word is a clue, and together the clues are convincing.
        </p>
        <p>
          The first real spam filters worked exactly like this, and a version of the method is still in
          use today. In this lesson we build one from 20 labeled training emails: 8 spam and 12 normal.
          The method is called{' '}
          <KeyTerm definition="A classifier that multiplies the prior chance of each class by how likely each observed feature is in that class, assuming the features are independent.">
            naive Bayes
          </KeyTerm>
          .
        </p>
        <ExplainerCallout variant="analogy" title="A detective weighing clues">
          <p>
            A detective starts with a hunch (“most visitors here are innocent”). Each clue makes the
            suspicion stronger or weaker: muddy shoes ×3, a solid alibi ÷10. The final judgment is the
            starting hunch adjusted by every clue in turn.
          </p>
        </ExplainerCallout>
      </ExplainerSection>

      <ExplainerSection id="bayes" title="Counting with Bayes">
        <p>
          Start with one word and plain counting. The picture below follows 100 imagined emails.
        </p>

        <NaturalFrequencies />

        <p>
          Two numbers did all the work. The{' '}
          <KeyTerm definition="What you believe before seeing the evidence. Here: the share of all email that is spam.">
            prior
          </KeyTerm>{' '}
          is how common spam is before you read anything (40%). The{' '}
          <KeyTerm definition="How likely the evidence is if a class is true. Here: how often a word appears in spam, or in normal email.">
            likelihood
          </KeyTerm>{' '}
          is how common the word is inside each class (50% of spam, 5% of normal email). Combine them and
          you get the{' '}
          <KeyTerm definition="What you believe after seeing the evidence. Here: the chance that this email is spam, given its words.">
            posterior
          </KeyTerm>
          : the chance of spam after reading the word. This way of updating a belief with evidence is{' '}
          <strong>Bayes’ rule</strong>.
        </p>

        <MathReveal>
          <p>For one word w, Bayes’ rule says</p>
          <MathFormula block>{'P(\\text{spam} \\mid w) = \\frac{P(w \\mid \\text{spam})\\, P(\\text{spam})}{P(w \\mid \\text{spam})\\, P(\\text{spam}) + P(w \\mid \\text{normal})\\, P(\\text{normal})}'}</MathFormula>
          <p>
            With the numbers above: (0.5 × 0.4) / (0.5 × 0.4 + 0.05 × 0.6) = 0.20 / 0.23 ≈ 0.87. The same
            87% as counting 20 out of 23.
          </p>
        </MathReveal>

        <QuickCheck
          question="Spam is only 1% of all email at a company. A word appears in 50% of spam and 5% of normal email. Is an email with that word probably spam?"
          options={[
            {
              label: 'Yes, the word is 10 times more common in spam',
              feedback:
                'The word is strong evidence, but spam is very rare here. Out of 10,000 emails: 50 spam with the word, but 495 normal emails with it too. Only about 9% of emails with the word are spam.',
            },
            {
              label: 'No, because spam is so rare that most emails with the word are still normal',
              correct: true,
              feedback:
                'Right. The prior matters. 0.5 × 0.01 = 0.005 against 0.05 × 0.99 ≈ 0.05, so the chance of spam is only about 9%.',
            },
          ]}
        />
      </ExplainerSection>

      <ExplainerSection id="words" title="Learning from words">
        <p>
          “Training” a naive Bayes filter is only counting. For every word, count how often it appears in
          the spam emails and in the normal ones. Explore the 20 training emails:
        </p>

        <WordCounter />

        <p>
          These counts become the likelihoods. For example, “free” makes up 6 of the 35 words of spam
          but only 2 of the 30 words of normal email. So seeing “free” makes spam more likely, but it
          does not prove it: some friends invite you to a free lunch.
        </p>
      </ExplainerSection>

      <ExplainerSection id="score" title="Scoring an email">
        <p>
          An email has many words. Naive Bayes treats each one as a separate clue, and multiplies: start
          with the prior odds of spam, then multiply by one factor for each word. A factor above 1 pushes
          toward spam, below 1 toward normal email. Type your own email, or start from an example.
        </p>

        <SpamScorer />

        <p>
          Two details matter in practice. First, the prior: if almost all your email is normal, a few
          spammy words are not enough. Second,{' '}
          <KeyTerm definition="Adding a small count (often 1) to every word in every class, so no word gets a probability of exactly 0.">
            smoothing
          </KeyTerm>
          . Without it, “click” never appeared in normal email, so its likelihood there is exactly 0.
          Multiplying by 0 wipes out every other clue: one word decides alone. Adding 1 to every count
          (Laplace smoothing) keeps every probability above 0, so no single word can veto the rest.
        </p>

        <MathReveal>
          <p>
            For an email with words <MathFormula>{'w_1, \\ldots, w_n'}</MathFormula>, naive Bayes compares
          </p>
          <MathFormula block>{'P(\\text{spam}) \\prod_{i=1}^{n} P(w_i \\mid \\text{spam}) \\quad \\text{vs.} \\quad P(\\text{normal}) \\prod_{i=1}^{n} P(w_i \\mid \\text{normal})'}</MathFormula>
          <p>With add-one smoothing, where V is the number of different words in the training emails:</p>
          <MathFormula block>{'P(w \\mid \\text{spam}) = \\frac{\\text{count}(w, \\text{spam}) + 1}{\\text{total words in spam} + V}'}</MathFormula>
          <p>
            Products of many small numbers get too tiny for a computer, so real filters add logarithms
            instead: <MathFormula>{'\\log P(\\text{spam}) + \\sum_i \\log P(w_i \\mid \\text{spam})'}</MathFormula>.
            The bars in the widget show each word’s log ratio. The sum of log ratios is a weighted sum of
            word counts, the same shape as the score in{' '}
            <LessonLink slug="logistic-regression">logistic regression</LessonLink>. The difference is how
            the weights are found: naive Bayes counts, logistic regression uses gradient descent.
          </p>
        </MathReveal>

        <QuickCheck
          question="Why do we add 1 to every word count (smoothing)?"
          options={[
            {
              label: 'So that a word never seen in one class does not force that class to probability 0',
              correct: true,
              feedback: 'Right. A single 0 in the product would wipe out every other clue.',
            },
            {
              label: 'To make spam words count more',
              feedback: 'Smoothing adds the same small count to every word in both classes. It favors neither side.',
            },
            {
              label: 'Because training emails are often misspelled',
              feedback: 'Smoothing is about words that are missing from one class in a small training set, not about spelling.',
            },
          ]}
        />
      </ExplainerSection>

      <ExplainerSection id="naive" title="Why “naive”?">
        <p>
          Multiplying one factor per word assumes that words are independent clues: that seeing “free”
          tells you nothing about whether “prize” will also appear. That is clearly false. Spam words come
          in packs, and “free prize” is one idea, not two separate clues. Because of this, naive Bayes
          counts the same evidence twice and tends to be overconfident: its probabilities are often close
          to 0% or 100% even when it should be less sure.
        </p>
        <p>
          Yet its decisions (spam or not) are often good, because the ranking of the classes survives
          the over-counting. Add that it is fast, needs very little data, and is easy to explain, and you
          can see why it is a common first model for text. With enough data, models that learn how words
          interact usually win; see <LessonLink slug="embeddings">embeddings</LessonLink> later.
        </p>
        <ExplainerCallout variant="note" title="One honest simplification">
          <p>
            Real filters use many more emails, all words including short ones, and extra signals such as
            the sender and links. The method is the same as the one you just used.
          </p>
        </ExplainerCallout>

        <QuickCheck
          question="An email says “free free free free”. What does naive Bayes do?"
          options={[
            {
              label: 'Counts “free” once, because it is the same word',
              feedback: 'This version (multinomial naive Bayes) multiplies one factor per word occurrence, so repeats count.',
            },
            {
              label: 'Multiplies the “free” factor four times, as if they were four separate clues',
              correct: true,
              feedback:
                'Right. Try it in the widget. This is the “naive” independence assumption at work, and why the model can get overconfident.',
            },
          ]}
        />
      </ExplainerSection>

      <ExplainerSection id="recap" title="Recap">
        <Recap
          items={[
            'Explain prior, likelihood and posterior with a 100-email picture.',
            'Train a naive Bayes filter by counting words in each class.',
            'Score an email by multiplying the prior odds by one factor per word.',
            'Explain why smoothing stops one unseen word from deciding alone.',
            'Say what is “naive” about it, and why it still works well for text.',
          ]}
          nextSlug="decision-trees"
        />
      </ExplainerSection>
    </LessonPage>
  )
}
