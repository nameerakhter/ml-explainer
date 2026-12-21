import { createFileRoute } from '@tanstack/react-router'

import { KeyTerm } from '../-start-here-kit/key-term'
import { LessonPage } from '../-start-here-kit/lesson-page'
import { MathReveal } from '../-start-here-kit/math-reveal'
import { LessonLink } from '../-start-here-kit/prose'
import { QuickCheck } from '../-start-here-kit/quick-check'
import { Recap } from '../-start-here-kit/recap'

import KnobExplorer from './-components/knob-explorer'

import { ExplainerCallout, ExplainerSection, MathFormula } from '@/components/ml-explainer'

const SECTIONS = [
  { id: 'question', title: 'A question to start' },
  { id: 'machine', title: 'A model is a machine' },
  { id: 'knobs', title: 'Turn the knobs' },
  { id: 'words', title: 'Parameters' },
  { id: 'bigger', title: 'Bigger models, same idea' },
  { id: 'recap', title: 'Recap' },
]

export const Route = createFileRoute('/_app/models-as-functions/')({
  head: () => ({ meta: [{ title: 'Models are functions with knobs — ML Explainer' }] }),
  component: ModelsAsFunctionsPage,
})

function ModelsAsFunctionsPage() {
  return (
    <LessonPage slug="models-as-functions" sections={SECTIONS}>
      <ExplainerSection id="question" title="A question to start">
        <p>
          People talk about “the AI model” as if it were something mysterious. It is not. Every model you will meet on
          this site — from a straight line to a chatbot — is the same kind of thing: <strong>a machine that takes
          numbers in, gives numbers out, and has knobs that change what it does.</strong>
        </p>
        <p>
          In this lesson you will build the simplest useful model for our ice-cream cart, and turn its two knobs by
          hand.
        </p>
      </ExplainerSection>

      <ExplainerSection id="machine" title="A model is a machine">
        <p>
          In math, a machine that turns an input into an output is called a{' '}
          <KeyTerm definition="A rule that turns each input into exactly one output. Same input, same output, every time.">
            function
          </KeyTerm>
          . You give it a number; it gives you back a number. Same input, same output, every time.
        </p>
        <ExplainerCallout variant="analogy" title="A coffee machine with two dials">
          <p>
            Put in a cup size, get out coffee. The machine also has two dials: strength and temperature. Same cup
            size, different dial settings, different coffee. A model is the same: the input is the day’s
            temperature, the output is a number of cones, and the dials decide how one becomes the other.
          </p>
        </ExplainerCallout>
        <p>For the ice-cream cart, here is a simple machine you can say in one sentence:</p>
        <p className="border-primary/40 bg-primary/5 rounded-lg border-l-4 px-4 py-3 font-medium">
          Start with <span className="font-mono">b</span> cones for a mild 20 °C day. Then add{' '}
          <span className="font-mono">w</span> cones for every degree warmer (and take{' '}
          <span className="font-mono">w</span> away for every degree cooler).
        </p>
        <p>
          The two letters are the knobs. <span className="font-mono">b</span> says how many cones a normal day
          needs. <span className="font-mono">w</span> says how much the weather matters. With{' '}
          <span className="font-mono">b = 85</span> and <span className="font-mono">w = 5</span>, a 24 °C day gives
          85 + 5 × 4 = 105 cones.
        </p>
      </ExplainerSection>

      <ExplainerSection id="knobs" title="Turn the knobs">
        <p>
          Below, the model is drawn as a green line: its answer for every temperature at once. The orange ring is one
          question you ask it. Move the knobs and watch the line. Try to make it pass through the middle of the real
          days.
        </p>

        <KnobExplorer />

        <p>
          Notice what each knob does to the line. <span className="font-mono">b</span> slides the whole line up and
          down; it is the height of the line at 20 °C (the small green dot). <span className="font-mono">w</span>{' '}
          tilts the line around that dot. A steeper line means the weather matters more. A flat line means it does
          not matter at all.
        </p>

        <QuickCheck
          question={
            <>
              You turn <span className="font-mono">b</span> up by 10 and leave <span className="font-mono">w</span>{' '}
              alone. What happens to the predictions?
            </>
          }
          options={[
            {
              label: 'Every prediction goes up by 10 cones.',
              correct: true,
              feedback: (
                <>
                  <span className="font-mono">b</span> is added to every answer, so the whole line moves up by 10.
                  The tilt stays the same.
                </>
              ),
            },
            {
              label: 'Only hot days go up.',
              feedback: (
                <>
                  That would be a change in tilt, which is <span className="font-mono">w</span>’s job.{' '}
                  <span className="font-mono">b</span> moves every day by the same amount.
                </>
              ),
            },
            {
              label: 'The predictions go up by 10 cones per degree.',
              feedback: (
                <>
                  “Per degree” is what <span className="font-mono">w</span> controls.{' '}
                  <span className="font-mono">b</span> adds a fixed amount, whatever the temperature.
                </>
              ),
            },
          ]}
        />
      </ExplainerSection>

      <ExplainerSection id="words" title="Parameters">
        <p>
          The knob values are called the model’s{' '}
          <KeyTerm definition="A number inside the model that changes its answers and that training adjusts. Our model has two: w and b.">
            parameters
          </KeyTerm>
          . Our model has two. <span className="font-mono">w</span> is often called a{' '}
          <KeyTerm definition="A parameter that multiplies an input. It says how much that input matters.">
            weight
          </KeyTerm>
          , because it says how much the input weighs in the answer. <span className="font-mono">b</span> is called
          the{' '}
          <KeyTerm definition="A parameter that is added to every answer, whatever the input. It shifts all predictions up or down.">
            bias
          </KeyTerm>{' '}
          (it has nothing to do with being unfair — it is the starting amount).
        </p>
        <p>
          Now we can say exactly what “training” means: <strong>training is finding good values for the
          parameters</strong>. You did it by hand with two sliders. A computer does it by itself — and the next three
          lessons show how.
        </p>
        <MathReveal>
          <p>
            Write the input (temperature) as <MathFormula>{'t'}</MathFormula> and the model’s answer as{' '}
            <MathFormula>{'\\hat{y}'}</MathFormula> (“y-hat”; the hat means “a prediction, not the real value”).
            Our model is:
          </p>
          <MathFormula block>{'\\hat{y} = b + w\\,(t - 20)'}</MathFormula>
          <p>
            If you call the input <MathFormula>{'x = t - 20'}</MathFormula> (degrees above 20 °C), you get the
            textbook form of a straight line:
          </p>
          <MathFormula block>{'\\hat{y} = w\\,x + b'}</MathFormula>
          <p>
            Measuring from 20 °C is our choice. It makes <MathFormula>{'b'}</MathFormula> mean something real
            (sales on a 20 °C day) instead of “sales at 0 °C”, a day the cart has never seen. Both versions draw the
            same lines; only the meaning of <MathFormula>{'b'}</MathFormula> changes.
          </p>
        </MathReveal>
      </ExplainerSection>

      <ExplainerSection id="bigger" title="Bigger models, same idea">
        <p>
          A straight line is the simplest model, and often a good one. But it is still a function with knobs. Bigger
          models are, too:
        </p>
        <ul className="list-disc space-y-3 pl-6">
          <li>
            <strong>More inputs, more knobs.</strong> Use rain and weekend as well, and each gets its own weight:
            “start at <span className="font-mono">b</span>, add <span className="font-mono">w₁</span> per degree,
            add <span className="font-mono">w₂</span> if it is a weekend, subtract{' '}
            <span className="font-mono">w₃</span> if it rains.” That is{' '}
            <LessonLink to="linear-regression">linear regression</LessonLink> with several features.
          </li>
          <li>
            <strong>Bends instead of straight lines.</strong> Some patterns curve. Models for those have knobs that
            bend the line.
          </li>
          <li>
            <strong>Huge models.</strong> A neural network that recognizes photos has millions of knobs. Large
            language models have billions. Nobody turns those by hand.
          </li>
        </ul>
        <QuickCheck
          question={
            <>
              A model predicts the same number of cones for every day. What do you know about its{' '}
              <span className="font-mono">w</span>?
            </>
          }
          options={[
            {
              label: (
                <>
                  <span className="font-mono">w = 0</span>
                </>
              ),
              correct: true,
              feedback: 'With zero cones per degree, temperature has no effect: the line is flat.',
            },
            {
              label: (
                <>
                  <span className="font-mono">w</span> is very large
                </>
              ),
              feedback: 'A large w makes the line steep, so hot and cold days get very different answers.',
            },
            {
              label: 'Nothing — it depends on b',
              feedback: 'b only sets the height of the line. A flat line (same answer every day) needs w = 0.',
            },
          ]}
        />
        <ExplainerCallout variant="tip" title="The big open question">
          <p>
            You found good knob values by looking at the dots. But how would a computer know the line is “good”? It
            needs a number that says how wrong the model is. That number is the topic of the next lesson.
          </p>
        </ExplainerCallout>
      </ExplainerSection>

      <ExplainerSection id="recap" title="Recap">
        <Recap
          items={[
            'Describe a model as a function: input in, prediction out.',
            <>
              Say what the knobs of a line do: <span className="font-mono">b</span> moves it up and down,{' '}
              <span className="font-mono">w</span> tilts it.
            </>,
            'Use the words parameter, weight and bias.',
            'Explain training as “finding good parameter values”.',
          ]}
          next="loss-functions"
        />
      </ExplainerSection>
    </LessonPage>
  )
}
