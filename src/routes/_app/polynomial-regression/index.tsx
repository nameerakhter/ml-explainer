import { createFileRoute } from '@tanstack/react-router'

import {
  KeyTerm,
  LessonLink,
  LessonPage,
  MathReveal,
  QuickCheck,
  Recap,
} from '../-track-supervised'

import BendTheLine from './-components/bend-the-line'
import DegreeExplorer from './-components/degree-explorer'
import FeatureRecipes from './-components/feature-recipes'

import { ExplainerCallout, ExplainerSection, MathFormula } from '@/components/ml-explainer'

const SECTIONS = [
  { id: 'question', title: 'A U-shaped question' },
  { id: 'bend', title: 'Bend the line' },
  { id: 'trick', title: 'The trick: new features' },
  { id: 'degree', title: 'How much bend?' },
  { id: 'engineering', title: 'Feature engineering' },
  { id: 'recap', title: 'Recap' },
]

export const Route = createFileRoute('/_app/polynomial-regression/')({
  head: () => ({ meta: [{ title: 'Curves & feature engineering — ML Explainer' }] }),
  component: PolynomialRegressionPage,
})

function PolynomialRegressionPage() {
  return (
    <LessonPage slug="polynomial-regression" sections={SECTIONS}>
      <ExplainerSection id="question" title="A U-shaped question">
        <p>
          At what speed does your car use the least fuel? Drive very slowly and the engine works hard
          for little distance. Drive very fast and the air pushes back hard. Somewhere in the middle is
          a sweet spot.
        </p>
        <p>
          In this lesson we follow <strong>one small car</strong>. We measured its fuel use on 12
          trips, each at a steady speed. We want a model that predicts fuel use from speed, and that
          can tell us the best speed.
        </p>
        <p>
          In <LessonLink slug="linear-regression">linear regression</LessonLink> the model was a
          straight line: <em>prediction = weight × input + bias</em>. A straight line can only go up,
          go down or stay flat. Our data goes down and then up again. So a straight line will miss.
          This lesson shows a surprisingly simple fix.
        </p>
        <ExplainerCallout variant="analogy" title="A ruler versus a flexible strip">
          <p>
            A straight line is like a stiff ruler: you can move it and tilt it, but not bend it. The
            fix in this lesson gives you a strip of plastic that you can also bend. You still only
            turn knobs; there are just more knobs.
          </p>
        </ExplainerCallout>
      </ExplainerSection>

      <ExplainerSection id="bend" title="Bend the line">
        <p>
          Below, the blue dots are the 12 trips. Your model has three knobs. <strong>Height</strong>{' '}
          moves the curve up and down. <strong>Tilt</strong> rotates it, like the weight in linear
          regression. <strong>Bend</strong> is new: it curves the line into a U or an upside-down U.
          The dashed pink lines are the misses.
        </p>

        <BendTheLine />

        <p>
          With bend at 0 you have a normal straight line, and the misses stay large at both ends. As
          soon as you add bend, the curve can dip in the middle and rise at both sides, like the data.
          The lowest point of the curve is your model’s answer to “which speed saves the most fuel?”.
        </p>

        <QuickCheck
          question="With the bend knob at 0, what kind of model do you have?"
          options={[
            {
              label: 'A straight line, the same as linear regression',
              correct: true,
              feedback:
                'Yes. Bend multiplies speed². When it is 0, that part disappears and only height + tilt × speed is left.',
            },
            {
              label: 'A U-shaped curve that is very flat',
              feedback:
                'A flat U would need a small bend that is not 0. At exactly 0 the speed² part is gone, so the model is a straight line.',
            },
            {
              label: 'No model at all',
              feedback: 'Height and tilt still work. Together they make a straight line.',
            },
          ]}
        />
      </ExplainerSection>

      <ExplainerSection id="trick" title="The trick: new features">
        <p>
          Here is the surprise. The bend knob did not need a new kind of model. We gave the same
          linear model one more input column: <strong>speed squared</strong>. For a trip at 60 km/h,
          the model now sees two numbers, 60 and 3,600.
        </p>
        <p>
          Then it does what linear regression always does: multiply each input by a weight and add
          everything up. So all the tools you know still work. The loss is still the{' '}
          <LessonLink slug="loss-functions">mean squared error</LessonLink>, and{' '}
          <LessonLink slug="gradient-descent">gradient descent</LessonLink> or the normal equation
          still find the best weights.
        </p>
        <p>
          Making new input columns from the ones you have is called{' '}
          <KeyTerm definition="Creating new input columns from existing ones, for example speed² from speed, so a simple model can capture more patterns.">
            feature engineering
          </KeyTerm>
          . Linear regression with powers of one input (x, x², x³, …) as features has its own name:{' '}
          <KeyTerm definition="Linear regression where the features are powers of the input: x, x², x³, … up to a chosen degree.">
            polynomial regression
          </KeyTerm>
          .
        </p>

        <MathReveal>
          <p>With one input x, a polynomial model of degree d is</p>
          <MathFormula block>{'\\hat{y} = w_0 + w_1 x + w_2 x^2 + \\cdots + w_d x^d'}</MathFormula>
          <p>
            Write the features of one example as a row{' '}
            <MathFormula>{'\\mathbf{x} = [1, x, x^2, \\ldots, x^d]'}</MathFormula>. Then the model is{' '}
            <MathFormula>{'\\hat{y} = \\mathbf{w}^\\top \\mathbf{x}'}</MathFormula>, exactly the linear
            model from before. It is a curve in x, but it is still a straight (linear) function of
            the weights. That is why the loss is still a smooth bowl with one bottom, and why the same
            fitting methods work.
          </p>
          <p>
            One practical detail: 126⁵ is about 32 billion, while 20⁵ is 3.2 million. Columns with such
            different sizes make fitting unstable. So the code first rescales speed to the range −1 to
            1 and then takes powers. The knobs in the widget above use that rescaled speed too.
          </p>
        </MathReveal>

        <QuickCheck
          question="Why is polynomial regression still called “linear”?"
          options={[
            {
              label: 'Because the curve it draws is a straight line',
              feedback: 'The curve bends. “Linear” here is not about the shape of the curve.',
            },
            {
              label: 'Because the prediction is a weighted sum of the features, so it is linear in the weights',
              correct: true,
              feedback:
                'Right. x² is a fixed column, computed before training. The model only learns the weights, and the prediction is a plain weighted sum of the columns.',
            },
            {
              label: 'Because it only works for one input feature',
              feedback: 'You can add powers and products of many features. The model is still a weighted sum.',
            },
          ]}
        />
      </ExplainerSection>

      <ExplainerSection id="degree" title="How much bend? The degree">
        <p>
          Why stop at speed²? We can also add speed³, speed⁴ and more. The highest power is the{' '}
          <KeyTerm definition="The highest power of the input in a polynomial model. Degree 1 is a line, degree 2 a parabola.">
            degree
          </KeyTerm>
          . Degree 1 is a straight line. Degree 2 is a parabola, like your hand-made curve. Each extra
          power adds one more weight, so the curve can make one more turn.
        </p>
        <p>
          Now the computer turns the knobs for you: for each degree, it finds the weights with the
          smallest training error. You choose only the degree. Below the chart you can see the feature
          table grow by one column per degree.
        </p>

        <DegreeExplorer />

        <p>
          As the degree grows, the training error always goes down or stays the same. A model with more
          knobs can always copy a simpler one by setting the extra weights to 0. At degree 11, 12
          weights fit 12 trips exactly, and the error is 0.
        </p>
        <p>
          But look at the curve between the dots: it swings far up and down. Real fuel use does not do
          that. Turn on the new trips, which the model never saw: the high-degree curve misses them
          badly. A model that learns the noise in its training data instead of the real pattern is{' '}
          <KeyTerm definition="When a model fits its training data so closely, noise included, that it predicts new data badly.">
            overfitting
          </KeyTerm>
          . The lessons on <LessonLink slug="overfitting">overfitting</LessonLink>,{' '}
          <LessonLink slug="train-test-split">train/test splits</LessonLink> and{' '}
          <LessonLink slug="regularization">regularization</LessonLink> show how to choose the degree
          with care.
        </p>

        <QuickCheck
          question="Degree 11 gives a training error of exactly 0. Should you use it to plan your trips?"
          options={[
            {
              label: 'Yes, zero error means a perfect model',
              feedback:
                'Zero error on the trips it was fitted to is not the same as good predictions. On new trips this curve is far off.',
            },
            {
              label: 'No, it copies the noise in 12 trips and predicts new trips badly',
              correct: true,
              feedback:
                'Right. Each measurement has some random noise. A curve that passes through every dot learns that noise too. Degree 3 does best on new trips here.',
            },
            {
              label: 'It depends on the learning rate',
              feedback:
                'The best weights for a given degree do not depend on the learning rate. The problem is the degree itself.',
            },
          ]}
        />
      </ExplainerSection>

      <ExplainerSection id="engineering" title="Feature engineering beyond powers">
        <p>
          Powers of one input are only one recipe. In practice, people who know the problem invent
          features that make the pattern easier for a simple model to see.
        </p>

        <FeatureRecipes />

        <ExplainerCallout variant="tip" title="Good features beat clever models">
          <p>
            A plain linear model with good features often beats a complex model with poor ones. The
            catch: every new feature is another knob that can overfit, and features with very
            different sizes need rescaling (see{' '}
            <LessonLink slug="feature-scaling">feature scaling</LessonLink>).
          </p>
        </ExplainerCallout>
        <p>
          Later in this track you will meet models that find bends by themselves, without hand-made
          features. <LessonLink slug="decision-trees">Decision trees</LessonLink> cut the input into
          boxes, and <LessonLink slug="gradient-boosting">gradient boosting</LessonLink> builds this
          same fuel curve out of many small steps.
        </p>
      </ExplainerSection>

      <ExplainerSection id="recap" title="Recap">
        <Recap
          items={[
            'Explain why a straight line cannot fit U-shaped data.',
            'Add x² (and higher powers) as new features so a linear model can draw curves.',
            'Say why polynomial regression is still linear: it is a weighted sum of fixed features.',
            'Choose a degree, and know that a very high degree fits noise and predicts new data badly.',
            'Give examples of feature engineering: products, logs and yes/no flags.',
          ]}
          nextSlug="logistic-regression"
        />
      </ExplainerSection>
    </LessonPage>
  )
}
