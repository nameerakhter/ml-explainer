import { createFileRoute } from '@tanstack/react-router'

import { KeyTerm } from '../-start-here-kit/key-term'
import { LessonPage } from '../-start-here-kit/lesson-page'
import { MathReveal } from '../-start-here-kit/math-reveal'
import { LessonLink } from '../-start-here-kit/prose'
import { QuickCheck } from '../-start-here-kit/quick-check'
import { Recap } from '../-start-here-kit/recap'

import DataExplorer from './-components/data-explorer'

import { ExplainerCallout, ExplainerSection, MathFormula } from '@/components/ml-explainer'

const SECTIONS = [
  { id: 'question', title: 'A question to start' },
  { id: 'notebook', title: 'Your notebook is a dataset' },
  { id: 'numbers', title: 'Everything becomes a number' },
  { id: 'choosing', title: 'Choosing good features' },
  { id: 'recap', title: 'Recap' },
]

export const Route = createFileRoute('/_app/data-and-features/')({
  head: () => ({ meta: [{ title: 'Data, features & labels — ML Explainer' }] }),
  component: DataAndFeaturesPage,
})

function DataAndFeaturesPage() {
  return (
    <LessonPage slug="data-and-features" sections={SECTIONS}>
      <ExplainerSection id="question" title="A question to start">
        <p>
          A music app suggests a song you end up loving. It never “hears” the song the way you do. What it sees is
          numbers: how fast the song is, how loud, how long, how often people skip it, how often people like you play
          it to the end.
        </p>
        <p>
          A computer can only learn from numbers. So before any learning happens, someone has to turn the world into
          a table of numbers. This lesson shows how — with the notes from our{' '}
          <LessonLink to="what-is-ml">ice-cream cart</LessonLink>.
        </p>
      </ExplainerSection>

      <ExplainerSection id="notebook" title="Your notebook is a dataset">
        <p>
          You did not only write down the temperature. Your notebook has a few more things for each day: hours of
          sunshine, whether it rained, whether it was a weekend, and the cones you sold. Written as a table, that
          notebook is a{' '}
          <KeyTerm definition="A table of examples. Each row is one example; each column is one measured thing.">
            dataset
          </KeyTerm>
          .
        </p>
        <ul className="list-disc space-y-3 pl-6">
          <li>
            Each <strong>row</strong> is one example: one day.
          </li>
          <li>
            Each column you use as an input is a{' '}
            <KeyTerm definition="One measurable input the model can use, like temperature or 'is it raining'. Also called an input variable.">
              feature
            </KeyTerm>
            : temperature, sunshine, rain, weekend.
          </li>
          <li>
            The column you want to predict is the{' '}
            <KeyTerm definition="The answer the model should learn to predict. Here: cones sold. Also called the target.">
              label
            </KeyTerm>
            : cones sold. It is the “right answer” for each example.
          </li>
        </ul>
        <p>
          Explore the notebook below. Each feature gives a different view of the same 12 days. Some views show a clear
          pattern. Some show nothing at all.
        </p>

        <DataExplorer />

        <p>
          Temperature and sunshine both line up well with sales. Day of the month does not: the 3rd is no better for
          ice cream than the 28th. A feature is only useful if it carries information about the label.
        </p>

        <QuickCheck
          question="You want to predict how many cones you will sell. In your notebook, which column is the label?"
          options={[
            {
              label: 'Temperature',
              feedback: 'Temperature is something you use to make the guess. That makes it a feature, not the label.',
            },
            {
              label: 'Cones sold',
              correct: true,
              feedback: 'The label is the thing you want to predict. Every past day has its real answer in that column.',
            },
            {
              label: 'The whole row',
              feedback: 'A row is one example. It holds the features and the label together.',
            },
          ]}
        />
      </ExplainerSection>

      <ExplainerSection id="numbers" title="Everything becomes a number">
        <p>
          Temperature and sunshine are numbers already. “Did it rain?” is a yes-or-no answer. The usual trick: write{' '}
          <strong>1 for yes and 0 for no</strong>. Now rain is a number too, and the chart above can put it on an
          axis.
        </p>
        <p>
          Select a day in the table above. The readout shows it the way the computer sees it: a short list of
          numbers for the features, and one number for the label. For Saturday the 1st that is{' '}
          <span className="font-mono">[22, 9, 0, 1]</span> → <span className="font-mono">105</span>. That list of
          numbers is called a{' '}
          <KeyTerm definition="The list of feature values for one example, in a fixed order. For one day: [temperature, sunshine, rain, weekend].">
            feature vector
          </KeyTerm>
          .
        </p>
        <ExplainerCallout variant="analogy" title="A form with fixed boxes">
          <p>
            Think of a paper form: box 1 is the temperature, box 2 the sunshine hours, box 3 rain, box 4 weekend.
            Every day fills in the same boxes in the same order. The model reads the boxes by position, so the order
            must never change.
          </p>
        </ExplainerCallout>
        <p>
          What about a word with more than two choices, like the flavour of the day (vanilla, chocolate, mint)? You
          could write 1, 2, 3 — but then the model thinks mint is “three times” vanilla, which makes no sense.
          Instead, give each flavour its own yes/no column: <em>is vanilla</em>, <em>is chocolate</em>,{' '}
          <em>is mint</em>. Exactly one of them is 1. This is called{' '}
          <KeyTerm definition="Turning a choice from a list into one yes/no column per option. Exactly one column is 1; the rest are 0. Mint becomes [0, 0, 1].">
            one-hot encoding
          </KeyTerm>
          .
        </p>
        <MathReveal>
          <p>
            Data scientists write the features of one example as <MathFormula>{'x'}</MathFormula> and its label as{' '}
            <MathFormula>{'y'}</MathFormula>. For Saturday the 1st:
          </p>
          <MathFormula block>{'x = [\\,x_1,\\ x_2,\\ x_3,\\ x_4\\,] = [\\,22,\\ 9,\\ 0,\\ 1\\,], \\qquad y = 105'}</MathFormula>
          <p>
            <MathFormula>{'x_1'}</MathFormula> is the temperature, <MathFormula>{'x_2'}</MathFormula> the sunshine
            hours, <MathFormula>{'x_3'}</MathFormula> rain and <MathFormula>{'x_4'}</MathFormula> weekend. With{' '}
            <MathFormula>{'n'}</MathFormula> days, the whole dataset is the list of pairs{' '}
            <MathFormula>{'(x^{(1)}, y^{(1)}), \\dots, (x^{(n)}, y^{(n)})'}</MathFormula>. Here{' '}
            <MathFormula>{'n = 12'}</MathFormula>.
          </p>
        </MathReveal>
        <QuickCheck
          question="The flavour of the day is chocolate. With the columns is vanilla, is chocolate, is mint, how does the computer see it?"
          options={[
            {
              label: '2',
              feedback:
                'That numbers the flavours 1, 2, 3. The model would then treat chocolate as “twice” vanilla, which means nothing.',
            },
            {
              label: '[0, 1, 0]',
              correct: true,
              feedback: 'One column per flavour, and only the chocolate column is 1. That is one-hot encoding.',
            },
            {
              label: '[1, 1, 0]',
              feedback: 'Two columns are 1 here. A day has exactly one flavour, so exactly one column must be 1.',
            },
          ]}
        />
      </ExplainerSection>

      <ExplainerSection id="choosing" title="Choosing good features">
        <p>Picking features is a big part of real machine-learning work. Three rules of thumb:</p>
        <ol className="list-decimal space-y-3 pl-6">
          <li>
            <strong>It must carry information about the label.</strong> Day of the month showed almost no pattern.
            Adding it gives the model nothing to learn from — and sometimes it learns a fake pattern by accident.
          </li>
          <li>
            <strong>You must know it when you make the prediction.</strong> You decide how many cones to bring in the
            morning. A feature like “cones sold by 3 pm” would make the model look brilliant on old data and useless
            in real life, because you do not know it at 8 am.
          </li>
          <li>
            <strong>Features can overlap.</strong> Sunny days are usually warm days, so sunshine and temperature tell
            a similar story. Keeping both is fine, but the second one adds less than you would expect.
          </li>
        </ol>
        <ExplainerCallout variant="note" title="One feature at a time can hide things">
          <p>
            In the chart, weekend showed almost no pattern on its own. But our hidden recipe for these numbers adds
            about 12 cones on weekends! The effect is hidden because temperature moves sales much more. A model that
            uses several features together can untangle this. Looking at one feature at a time is a good start, not
            the full story.
          </p>
        </ExplainerCallout>
        <QuickCheck
          question="Which of these can NOT be a feature for your 8 am decision about how many cones to bring?"
          options={[
            {
              label: 'The weather forecast for today',
              feedback: 'You can read the forecast before you leave home, so it is a fine feature.',
            },
            {
              label: 'Whether today is a Saturday',
              feedback: 'You always know the day of the week in advance. That makes it a fine feature.',
            },
            {
              label: 'How many cones you sold by lunchtime today',
              correct: true,
              feedback: 'You do not know it at 8 am. A model trained with it would look great on old data and fail in real use.',
            },
          ]}
        />
      </ExplainerSection>

      <ExplainerSection id="recap" title="Recap">
        <Recap
          items={[
            'Read a dataset: rows are examples, input columns are features, and the answer column is the label.',
            'Turn yes/no answers into 1 and 0, and categories into one-hot columns.',
            'See one example as a feature vector, like [22, 9, 0, 1] → 105.',
            'Judge a feature: does it carry information, and will you know it in time?',
          ]}
          next="models-as-functions"
        />
      </ExplainerSection>
    </LessonPage>
  )
}
