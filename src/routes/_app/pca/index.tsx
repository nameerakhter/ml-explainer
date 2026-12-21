import { createFileRoute, Link } from '@tanstack/react-router'

import Pca3DExplorer from './-components/pca-3d-explorer'
import ProjectionExplorer from './-components/projection-explorer'

import {
  ExplainerArticle,
  ExplainerCallout,
  ExplainerHero,
  ExplainerSection,
  MathFormula,
} from '@/components/ml-explainer'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { getLesson } from '@/lib/curriculum'
import { PEOPLE } from '@/lib/ml/datasets/unsupervised'
import { covariance, pca, standardize } from '@/lib/ml/pca'
import {
  KeyTerm,
  LessonLink,
  MathReveal,
  QuickCheck,
  Recap,
} from '@/routes/_app/k-means/-components/lesson-kit'

const LESSON = getLesson('pca')

const TWO = PEOPLE.map((p) => [p.height, p.armSpan])
const COV = covariance(TWO)
const PCA2 = pca(TWO)
const THREE_STD = pca(standardize(PEOPLE.map((p) => [p.height, p.armSpan, p.shoe])))

const f1 = (x: number) => x.toFixed(1)
const f2 = (x: number) => x.toFixed(2)
const pct = (x: number) => `${(x * 100).toFixed(1)}%`

const SECTIONS = [
  { id: 'the-question', title: 'Too many numbers' },
  { id: 'shadows', title: 'Shadows on a wall' },
  { id: 'best-line', title: 'Find the best line' },
  { id: 'the-math', title: 'How PCA finds it' },
  { id: 'three-d', title: 'More features' },
  { id: 'using-pca', title: 'Using PCA well' },
  { id: 'recap', title: 'Recap' },
]

export const Route = createFileRoute('/_app/pca/')({
  head: () => ({
    meta: [{ title: 'Principal component analysis (PCA) — ML Explainer' }],
  }),
  component: PcaPage,
})

function PcaPage() {
  return (
    <div className="m-0 w-full">
      <div className="border-border border-b px-6 py-3">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/">Home</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Principal component analysis</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <ExplainerHero
        eyebrow="Finding structure · Lesson 3 of 3"
        title="Principal component analysis (PCA)"
        subtitle={LESSON?.question ?? 'How do we squash many features into a few?'}
        author={`${LESSON?.minutes ?? 15}-minute read · Builds on: feature scaling`}
      />

      <ExplainerArticle sections={SECTIONS}>
        <ExplainerSection id="the-question" title="Too many numbers">
          <p>
            A clothing company measures 60 adults: height, arm span and shoe
            size. It wants to sort people into sizes S, M and L. For that it
            needs <em>one</em> number per person, not three. Which single
            number keeps the most information?
          </p>
          <p>
            The three measurements are not independent. Tall people tend to
            have long arms and big feet. So the three numbers mostly tell the
            same story: how big a person is. If we can find that shared
            direction, one number can stand in for all three.
          </p>
          <p>
            Turning many features into fewer, while losing as little as
            possible, is called{' '}
            <KeyTerm definition="Turning data with many features into data with fewer features, while keeping as much of the useful information as possible.">
              dimensionality reduction
            </KeyTerm>
            . The classic way to do it is principal component analysis, or PCA.
            Like the clustering lessons, it needs no labels: it only looks at
            the shape of the data.
          </p>
        </ExplainerSection>

        <ExplainerSection id="shadows" title="Shadows on a wall">
          <ExplainerCallout variant="analogy" title="Hold a pencil up to a lamp">
            <p>
              Hold a pencil between a lamp and a wall. If the pencil points at
              the lamp, its shadow is a dot: you cannot tell how long it is.
              Turn it sideways and the shadow shows its full length. The shadow
              has one dimension less than the pencil, but the right angle keeps
              almost everything you want to know.
            </p>
          </ExplainerCallout>
          <p>
            PCA does the same with data. It looks for the angle where the
            &quot;shadow&quot; of the data is as spread out as possible. A
            spread-out shadow keeps people apart, so you can still tell them
            from each other. A squashed shadow piles everyone on the same spot.
          </p>
          <p>
            We measure spread with{' '}
            <KeyTerm definition="The average squared distance of the values from their mean. A large variance means the values are spread out.">
              variance
            </KeyTerm>
            : the average squared distance from the mean. Start with just two
            features, height and arm span, and try to squash them into one.
          </p>
        </ExplainerSection>

        <ExplainerSection id="best-line" title="Find the best line">
          <p>
            Every person is a dot. Pick a line through the middle of the cloud
            and drop each dot straight onto it (the dashed lines). Each
            person&apos;s position along the line is their new, single number.
          </p>

          <ProjectionExplorer />

          <p>
            Look at the numbers. The line along height alone (0°) keeps about
            45% of the spread. The best line, at about{' '}
            {f1(
              (Math.atan2(PCA2.components[0][1], PCA2.components[0][0]) * 180) /
                Math.PI,
            )}
            °, keeps {pct(PCA2.explainedRatio[0])}. It runs along the long axis
            of the cloud, where tall-and-long-armed meets short-and-short-armed.
            That best direction is the first{' '}
            <KeyTerm definition="A direction in feature space found by PCA. The first one has the most variance; each next one has the most variance left while staying at a right angle to the ones before.">
              principal component
            </KeyTerm>{' '}
            (PC1). The worst line is exactly at a right angle to it. That is
            PC2: it holds the {pct(PCA2.explainedRatio[1])} that is left.
          </p>
          <p>
            There is a neat fact hiding in the widget. For every point, the
            distance to the center splits into two parts, like the two short
            sides of a right triangle: the part along the line (kept) and the
            dashed part (thrown away). So keeping the most spread is the same as
            throwing away the least. Both questions have the same answer.
          </p>

          <QuickCheck
            question="Why does PCA look for the direction with the most variance?"
            options={[
              {
                text: 'Because a spread-out projection keeps people apart, so the least information is lost.',
                correct: true,
                feedback:
                  'Right. If the projected values are spread out, different people still get different numbers. Low variance means everyone looks the same.',
              },
              {
                text: 'Because variance is the same thing as the error of a model.',
                feedback:
                  'Variance here just measures spread. PCA has no model predictions and no labels to be wrong about.',
              },
              {
                text: 'Because the direction with the most variance is always one of the original features.',
                feedback:
                  'Usually it is a mix of features. Here PC1 mixes height and arm span almost equally.',
              },
            ]}
          />
        </ExplainerSection>

        <ExplainerSection id="the-math" title="How PCA finds it">
          <p>
            You found PC1 by turning a line. A computer does not need to try
            every angle. It summarizes the data in a small table called the
            covariance matrix, and reads the best directions straight out of
            it.
          </p>
          <MathReveal
            summary={
              <p>
                In words: subtract the average from every feature. Build the
                covariance matrix, which says how much each pair of features
                moves together. Its eigenvectors are the principal components,
                and its eigenvalues are the variances along them. Sort them
                from biggest to smallest and keep the top few.
              </p>
            }
          >
            <p>
              <strong>1. Center the data.</strong> Subtract the mean of each
              feature, so the cloud sits around 0. Here the average person is{' '}
              {f1(PCA2.mean[0])} cm tall with an arm span of {f1(PCA2.mean[1])}{' '}
              cm.
            </p>
            <p>
              <strong>2. Covariance matrix.</strong> For centered data{' '}
              <MathFormula>{'X'}</MathFormula> with{' '}
              <MathFormula>{'n'}</MathFormula> rows:
            </p>
            <MathFormula block>
              {`C = \\frac{1}{n-1} X^\\top X = \\begin{pmatrix} ${f1(COV[0][0])} & ${f1(COV[0][1])} \\\\ ${f1(COV[1][0])} & ${f1(COV[1][1])} \\end{pmatrix}`}
            </MathFormula>
            <p>
              The diagonal holds the variance of height and of arm span (in
              cm²). The off-diagonal number is big and positive: the two
              features rise together.
            </p>
            <p>
              <strong>3. Variance along a direction.</strong> For a unit
              vector <MathFormula>{'u'}</MathFormula>, the variance of the
              shadows is:
            </p>
            <MathFormula block>{'\\operatorname{Var}(Xu) = u^\\top C\\, u'}</MathFormula>
            <p>
              <strong>4. Maximize it.</strong> The <MathFormula>{'u'}</MathFormula>{' '}
              that makes <MathFormula>{'u^\\top C u'}</MathFormula> largest is
              the eigenvector of <MathFormula>{'C'}</MathFormula> with the
              largest eigenvalue: <MathFormula>{'C u = \\lambda u'}</MathFormula>
              . For our data:
            </p>
            <MathFormula block>
              {`u_1 = \\begin{pmatrix} ${f2(PCA2.components[0][0])} \\\\ ${f2(PCA2.components[0][1])} \\end{pmatrix},\\ \\lambda_1 = ${f1(PCA2.variances[0])} \\qquad u_2 = \\begin{pmatrix} ${f2(PCA2.components[1][0])} \\\\ ${f2(PCA2.components[1][1])} \\end{pmatrix},\\ \\lambda_2 = ${f1(PCA2.variances[1])}`}
            </MathFormula>
            <p>
              The eigenvalues add up to the total variance (
              {f1(PCA2.variances[0] + PCA2.variances[1])} cm²). Each
              one&apos;s share is its{' '}
              <KeyTerm definition="The share of the total variance that one principal component holds: its eigenvalue divided by the sum of all eigenvalues.">
                explained variance ratio
              </KeyTerm>
              :{' '}
              <MathFormula>
                {`\\lambda_1 / (\\lambda_1 + \\lambda_2) = ${(PCA2.explainedRatio[0] * 100).toFixed(1)}\\%`}
              </MathFormula>
              .
            </p>
            <p>
              <strong>5. Project.</strong> A person&apos;s new number is{' '}
              <MathFormula>{'z = u_1^\\top (x - \\bar{x})'}</MathFormula>. To
              keep <MathFormula>{'k'}</MathFormula> numbers instead of one, use
              the top <MathFormula>{'k'}</MathFormula> eigenvectors. Libraries
              usually compute all of this with the singular value decomposition
              (SVD), which gives the same answer and is more stable.
            </p>
          </MathReveal>

          <QuickCheck
            question="PCA on two features gives eigenvalues 9 and 1. What share of the variance does PC1 explain?"
            options={[
              {
                text: '9%',
                feedback: 'The eigenvalue is a variance, not a percentage. Divide it by the total.',
              },
              {
                text: '90%',
                correct: true,
                feedback: '9 / (9 + 1) = 0.9. PC1 holds 90% of the total spread.',
              },
              {
                text: 'You cannot tell without the original data.',
                feedback:
                  'The eigenvalues are the variances along the components, and they add up to the total variance. That is all you need.',
              },
            ]}
          />
        </ExplainerSection>

        <ExplainerSection id="three-d" title="More features">
          <p>
            Now add shoe size. Shoe sizes are in EU units (38 to 48 here),
            while height is in centimeters (150 to 195). Raw variance depends on
            the unit, so the centimeter features would get the biggest say just
            because their numbers are bigger. To fix this we first{' '}
            <LessonLink slug="feature-scaling">standardize</LessonLink> each
            feature: subtract its mean and divide by its standard deviation.
            Every feature then has variance 1.
          </p>

          <Pca3DExplorer />

          <p>
            With three standardized features, PC1 keeps{' '}
            {pct(THREE_STD.explainedRatio[0])} of the spread. It points
            roughly equally along all three features: it really is
            &quot;overall body size&quot;. PC2 ({pct(THREE_STD.explainedRatio[1])})
            mostly contrasts shoe size with arm span: people with big feet
            for their arm span. PC3 holds the last{' '}
            {pct(THREE_STD.explainedRatio[2])}.
          </p>
          <p>
            The bars also show the raw-unit version. There PC1 looks even
            stronger, but partly for the wrong reason: shoe size has tiny
            numbers, so raw PCA almost ignores it. Scale first, unless your
            features already share a unit (like height and arm span, both in
            cm).
          </p>
          <ExplainerCallout variant="note" title="How many components to keep?">
            <p>
              A common rule: keep the fewest components that explain about 90
              to 95% of the variance. Another: plot the explained variance per
              component (a scree plot) and stop at the bend, like the elbow in{' '}
              <LessonLink slug="k-means">k-means</LessonLink>. With real data
              that has hundreds of features, a few dozen components often keep
              most of the spread.
            </p>
          </ExplainerCallout>
        </ExplainerSection>

        <ExplainerSection id="using-pca" title="Using PCA well">
          <p>What people use PCA for:</p>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <strong>Plotting</strong> data with many features in 2D, to look
              for groups (then cluster with{' '}
              <LessonLink slug="k-means">k-means</LessonLink> or{' '}
              <LessonLink slug="hierarchical-clustering-and-dbscan">DBSCAN</LessonLink>
              ).
            </li>
            <li>
              <strong>Compressing</strong> data so models train faster and need
              less memory.
            </li>
            <li>
              <strong>Removing noise</strong>: the last components often hold
              mostly measurement noise.
            </li>
          </ul>
          <p>Where it can mislead you:</p>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <strong>It only finds straight directions.</strong> If the data
              lies on a curve (a spiral, a ring), no straight line captures it.
              Methods such as{' '}
              <LessonLink slug="t-sne-and-umap">t-SNE and UMAP</LessonLink>{' '}
              handle curved structure.
            </li>
            <li>
              <strong>It depends on scaling,</strong> as you just saw.
            </li>
            <li>
              <strong>Components can be hard to name.</strong> &quot;Body
              size&quot; is easy. With 50 features, PC7 may be a mix nobody
              can explain.
            </li>
            <li>
              <strong>Most spread is not always most useful.</strong> PCA never
              sees labels. The direction that separates spam from not-spam
              could have small variance, and PCA might throw it away.
            </li>
          </ul>

          <QuickCheck
            question="You run PCA on unscaled features: income in dollars (0 to 200,000) and age in years (18 to 90). What will PC1 mostly be?"
            options={[
              {
                text: 'Income, because its numbers are much bigger, so its variance is much bigger.',
                correct: true,
                feedback:
                  'Yes. Raw variance depends on the unit. Income dominates until you standardize both features.',
              },
              {
                text: 'Age, because it matters more for most problems.',
                feedback:
                  'PCA does not know what matters for your problem. It only sees variance, and income has far more of it in raw units.',
              },
              {
                text: 'An equal mix of both, because PCA balances features automatically.',
                feedback:
                  'PCA does not rescale anything by itself. That is why you standardize first.',
              },
            ]}
          />
        </ExplainerSection>

        <ExplainerSection id="recap" title="Recap">
          <Recap
            items={[
              'Explain dimensionality reduction with the shadow analogy.',
              'Find the first principal component as the direction of most variance, and explain why it also throws away the least.',
              'Read explained-variance ratios and choose how many components to keep.',
              'Describe the steps: center, covariance matrix, eigenvectors, project.',
              'Standardize features before PCA when their units differ.',
              'Know the limits: straight directions only, no labels, components can be hard to name.',
            ]}
            nextSlug="t-sne-and-umap"
          />
        </ExplainerSection>
      </ExplainerArticle>
    </div>
  )
}
