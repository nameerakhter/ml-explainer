import { createFileRoute } from '@tanstack/react-router'

import RulesVsLearning from './-components/rules-vs-learning'
import TwoWaysDiagram from './-components/two-ways-diagram'

import {
  Analogy,
  Example,
  KeyTerm,
  LessonLayout,
  LessonLink,
  LessonSection,
  Note,
  QuickCheck,
} from '@/components/lesson'

export const Route = createFileRoute('/_app/what-is-ml/')({
  head: () => ({ meta: [{ title: 'What is machine learning? — ML Explainer' }] }),
  component: WhatIsMlPage,
})

function WhatIsMlPage() {
  return (
    <LessonLayout
      slug="what-is-ml"
      recap={[
        'Explain the difference between writing a rule and learning one from examples.',
        'Use the words example, model, training and prediction.',
        'Tell regression (predict a number) from classification (predict a category).',
        'Name two limits: a model only knows its data, and bad data makes a bad model.',
      ]}
      credits={
        <p>
          Want to skip ahead? The finished version of our ice-cream model is{' '}
          <LessonLink slug="linear-regression">linear regression</LessonLink>.
        </p>
      }
    >
      <LessonSection id="question" title="A question to start">
        <p>
          Your phone can find every photo of your dog. Nobody wrote a rule like “a dog has four legs and floppy
          ears.” That rule would fail on the first dog that sits down. Instead, the phone <em>learned</em> what dogs
          look like from millions of example photos.
        </p>
        <p>
          That is the whole idea of machine learning: <strong>give the computer examples, and let it find the rule
          itself.</strong> In this lesson you will try both ways — writing a rule by hand, and letting a computer learn
          one — and see why the second way wins.
        </p>
        <Example title="Our running example: an ice-cream cart">
          <p>
            You sell ice cream from a cart in the park. Every morning you must decide how many cones to bring. Bring
            too few and you sell out by noon. Bring too many and they melt. You kept notes for 12 days: the
            temperature, and how many cones you sold. We will use this cart for the whole “Start here” track.
          </p>
        </Example>
      </LessonSection>

      <LessonSection id="rules" title="Rules vs. examples">
        <p>
          First, be the programmer. Write a rule for tomorrow with the three sliders: “if it is warmer than some
          temperature, bring this many cones; otherwise bring that many.” The readout tells you how far your rule
          would have been off on the days you already know.
        </p>
        <p>
          Then press <strong>Let the computer learn</strong>. The computer looks at the same 12 days and finds its own
          rule. Finally, add some new days by tapping the chart, and watch which rule keeps up.
        </p>

        <RulesVsLearning />

        <p>
          Your rule can be decent. But you had to look at the dots and think. Every time the data changes — a new
          summer, a new park, a new flavour — you have to think again. The learned rule updates itself the moment it
          sees new days. Now imagine the job has 100 inputs instead of one (temperature, rain, day of the week, a
          football match nearby…). Nobody can tune 100 sliders by hand. A computer can.
        </p>

        <TwoWaysDiagram />

        <QuickCheck
          question="What does our ice-cream forecaster need that a normal program does not?"
          options={[
            {
              label: 'A faster computer.',
              feedback: 'Speed helps, but it is not the difference. A slow computer can still learn from examples.',
            },
            {
              label: 'Examples to learn from: past days with their real sales.',
              correct: true,
              feedback:
                'The examples are what it learns from. Most ML you will meet first also needs the right answer in each example, like the real sales. Later on this page you will see a kind that learns without answers.',
            },
            {
              label: 'A programmer who writes the exact rule first.',
              feedback: 'That is normal programming. In machine learning, the computer finds the rule from examples.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="words" title="The words for it">
        <p>Machine learning uses a few words again and again. Here they are, with the ice-cream cart:</p>
        <ul className="list-disc space-y-3 pl-6">
          <li>
            An{' '}
            <KeyTerm id="example">example</KeyTerm>{' '}
            is one day in your notes: 27 °C, 128 cones sold.
          </li>
          <li>
            A{' '}
            <KeyTerm id="model">model</KeyTerm>{' '}
            is the rule the computer ends up with — the green line in the chart. You give it a temperature; it gives
            you a number of cones.
          </li>
          <li>
            <KeyTerm id="training">Training</KeyTerm>{' '}
            is the search for a good model. The computer tries a rule, checks how wrong it is on the examples, and
            adjusts it.
          </li>
          <li>
            A{' '}
            <KeyTerm id="prediction">prediction</KeyTerm>{' '}
            is what the model says about a new day: “Tomorrow is 24 °C, so bring about 106 cones.”
          </li>
        </ul>
        <p>
          The rest of this track opens up that word “training”. How do we turn the computer’s rule into something it
          can adjust? How does it measure how wrong it is? And how does it know which way to adjust? By lesson 6 you
          will watch it happen step by step.
        </p>
        <Analogy title="Learning to throw darts">
          <p>
            Nobody learns darts from a rulebook about arm angles. You throw, see where the dart lands, and adjust a
            little. After many throws, you hit the board. Training a model works the same way: try, measure the
            miss, adjust a little, repeat.
          </p>
        </Analogy>
      </LessonSection>

      <LessonSection id="kinds" title="Kinds of machine learning">
        <p>There are three big families. You will meet all three on this site.</p>
        <ul className="list-disc space-y-3 pl-6">
          <li>
            <KeyTerm id="supervised-learning">Supervised learning</KeyTerm>
            : every example comes with the right answer. Our cart is supervised: each day comes with its real sales.
            When the answer is a number (cones, a house price) it is called <strong>regression</strong>. When the
            answer is a category (spam or not spam, cat or dog) it is called <strong>classification</strong>.
          </li>
          <li>
            <KeyTerm id="unsupervised-learning">Unsupervised learning</KeyTerm>
            : there are no answers, only data. The computer looks for groups or patterns, for example customers who
            buy similar things.
          </li>
          <li>
            <KeyTerm id="reinforcement-learning">Reinforcement learning</KeyTerm>
            : the computer acts, gets a reward or a penalty, and adjusts. This is how computers learn to play games.
          </li>
        </ul>
        <QuickCheck
          question="An email app sorts each new email into “spam” or “not spam”, using thousands of emails that people already marked. Which kind is this?"
          options={[
            {
              label: 'Supervised learning — classification',
              correct: true,
              feedback: 'The marked emails are examples with answers (supervised), and the answer is a category (classification).',
            },
            {
              label: 'Supervised learning — regression',
              feedback: 'It is supervised, but the answer is a category (spam or not), not a number. That makes it classification.',
            },
            {
              label: 'Unsupervised learning',
              feedback: 'People already marked the emails, so the examples come with answers. That makes it supervised.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="limits" title="What it cannot do">
        <p>
          Machine learning is powerful, but it is not magic. A model can only learn patterns that are in its
          examples.
        </p>
        <ul className="list-disc space-y-3 pl-6">
          <li>
            <strong>It cannot see what is not in the data.</strong> Our notes go from 11 °C to 29 °C. Ask the model
            about a 40 °C heatwave and it will draw the line further up — but it has never seen such a day. Maybe
            everyone stays home.
          </li>
          <li>
            <strong>Bad examples make a bad model.</strong> If you wrote down the wrong sales on some days, the model
            learns from those mistakes too.
          </li>
          <li>
            <strong>A pattern is not a reason.</strong> The model knows that hot days sell more cones. It does not
            know <em>why</em>.
          </li>
        </ul>
        <Note title="An honest simplification">
          <p>
            In the widget, the computer “learned” its line with a quick formula. Most real models are too big for a
            formula, so they learn step by step. That step-by-step method, gradient descent, is where this track is
            heading.
          </p>
        </Note>
      </LessonSection>

    </LessonLayout>
  )
}
