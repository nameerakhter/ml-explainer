import { createFileRoute, Link } from '@tanstack/react-router'

import ElbowExplorer from './-components/elbow-explorer'
import {
  LabelsVsNoLabels,
  MoonsFailure,
  StartComparison,
} from './-components/k-means-figures'
import KMeansPlayground from './-components/k-means-playground'
import {
  KeyTerm,
  LessonLink,
  MathReveal,
  QuickCheck,
  Recap,
} from './-components/lesson-kit'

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

const LESSON = getLesson('k-means')

const SECTIONS = [
  { id: 'the-question', title: 'Groups with no labels' },
  { id: 'the-idea', title: 'The k-means idea' },
  { id: 'play', title: 'Run it yourself' },
  { id: 'the-score', title: 'Scoring a clustering' },
  { id: 'bad-starts', title: 'Bad starts' },
  { id: 'choosing-k', title: 'Choosing k' },
  { id: 'limits', title: 'Where k-means struggles' },
  { id: 'recap', title: 'Recap' },
]

export const Route = createFileRoute('/_app/k-means/')({
  head: () => ({ meta: [{ title: 'k-means clustering — ML Explainer' }] }),
  component: KMeansPage,
})

function KMeansPage() {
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
              <BreadcrumbPage>k-means clustering</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <ExplainerHero
        eyebrow="Finding structure · Lesson 1 of 3"
        title="k-means clustering"
        subtitle={LESSON?.question ?? 'How can a computer find groups on its own?'}
        author={`${LESSON?.minutes ?? 12}-minute read · Builds on: data, features & labels`}
      />

      <ExplainerArticle sections={SECTIONS}>
        <ExplainerSection id="the-question" title="Groups with no labels">
          <p>
            A small online shop has 86 customers. The owner wants to send a
            different email to each <em>kind</em> of customer. There is one
            problem: nobody has ever written down what kinds exist. There is no
            column called &quot;customer type&quot;.
          </p>
          <p>
            What the shop does have is numbers. For each customer it knows two{' '}
            <LessonLink slug="data-and-features">features</LessonLink>: how
            often they visit, and how much they spend per order. We scaled both
            to a score from 0 to 10, so they are on the same ruler (the{' '}
            <LessonLink slug="feature-scaling">feature scaling</LessonLink>{' '}
            lesson explains why that matters).
          </p>

          <LabelsVsNoLabels />

          <p>
            In earlier lessons, every example came with an answer (a price, a
            &quot;spam&quot; or &quot;not spam&quot;). That is{' '}
            <KeyTerm definition="Learning from examples that come with the right answer (a label), so the model can learn to predict that answer.">
              supervised learning
            </KeyTerm>
            . Here we have no answers at all. Finding structure in data with no
            labels is called{' '}
            <KeyTerm definition="Learning from data with no labels. The goal is to find structure, such as groups or main directions, in the data itself.">
              unsupervised learning
            </KeyTerm>
            . A group of points that sit close together is a{' '}
            <KeyTerm definition="A group of data points that are closer to each other than to points in other groups.">
              cluster
            </KeyTerm>
            .
          </p>
          <p>
            Look at the gray plot. You can probably see four clumps. Your eye
            did that in a second. This lesson shows how a computer does it with
            two simple rules.
          </p>

          <QuickCheck
            question="Which of these is an unsupervised task?"
            options={[
              {
                text: 'Predict a house price from its size, using past sales.',
                feedback:
                  'Past sales come with prices, which are the answers. That makes it supervised (regression).',
              },
              {
                text: 'Sort news articles into topics when nobody has defined the topics.',
                correct: true,
                feedback:
                  'There are no labels to learn from. The algorithm must find groups of similar articles on its own.',
              },
              {
                text: 'Decide if an email is spam, using emails people marked as spam.',
                feedback:
                  'The "marked as spam" flag is a label. Learning from it is supervised (classification).',
              },
            ]}
          />
        </ExplainerSection>

        <ExplainerSection id="the-idea" title="The k-means idea">
          <ExplainerCallout variant="analogy" title="Opening pizza shops">
            <p>
              You want to open 4 pizza shops in a town. Every home orders from
              its nearest shop. Where do you put the shops?
            </p>
            <p>
              Try this: put the 4 shops anywhere. Each home picks its nearest
              shop. Now move each shop to the middle of the homes that picked
              it. Some homes now have a new nearest shop, so they switch. Move
              the shops again. Repeat until nobody switches.
            </p>
          </ExplainerCallout>
          <p>
            That is the whole algorithm. In k-means, the &quot;shops&quot; are
            called{' '}
            <KeyTerm definition="The center of a cluster: the average position of all points in it. In k-means, each cluster is represented by its centroid.">
              centroids
            </KeyTerm>
            , and <strong>k</strong> is how many of them you use. You pick k
            before you start. The algorithm repeats two rules:
          </p>
          <ol className="list-decimal space-y-2 pl-6">
            <li>
              <strong>Assign.</strong> Every point joins the centroid closest
              to it.
            </li>
            <li>
              <strong>Update.</strong> Every centroid moves to the average
              position (the mean) of the points that joined it. That is where
              the &quot;means&quot; in k-means comes from.
            </li>
          </ol>
          <p>
            It stops when an assign step changes nothing. At that point the
            centroids cannot move either, so the answer is final.
          </p>
        </ExplainerSection>

        <ExplainerSection id="play" title="Run it yourself">
          <p>
            Here are the 86 customers. Click the plot to drop centroids where
            you like, then press <strong>Step</strong> to apply one rule at a
            time. The shaded areas show each centroid&apos;s territory: every
            spot in a shaded area is closest to that centroid.
          </p>

          <KMeansPlayground />

          <p>
            Watch what happens to the dashed paths. Centroids take big moves at
            first, then small ones, then stop. On this data, 4 well-placed seeds
            finish in one or two rounds. Bad seeds need more rounds, and can end
            in the wrong place.
          </p>
        </ExplainerSection>

        <ExplainerSection id="the-score" title="Scoring a clustering">
          <p>
            How do we know one clustering is better than another? k-means uses
            one number. For every point, measure the distance to its centroid
            and square it. Add all of those up. The total is called{' '}
            <KeyTerm definition="The sum of squared distances from every point to the centroid of its cluster. Lower means tighter clusters. Also called the within-cluster sum of squares.">
              inertia
            </KeyTerm>
            . Tight, compact groups give a small inertia. Spread-out groups give
            a large one.
          </p>
          <p>
            This is a{' '}
            <LessonLink slug="loss-functions">loss function</LessonLink>, like
            the mean squared error you have seen before. The difference: there
            are no right answers to compare with. The loss measures how far
            points are from their own group&apos;s center.
          </p>

          <MathReveal
            summary={
              <p>
                In words: both rules can only lower the score (or keep it the
                same). Assigning a point to its nearest centroid can only
                shorten its distance. Moving a centroid to the mean of its
                points is the position that makes their squared distances
                smallest. A score that never goes up, with a finite number of
                ways to split the points, must stop.
              </p>
            }
          >
            <p>
              Call the points <MathFormula>{'x_1, \\dots, x_n'}</MathFormula>,
              the centroids <MathFormula>{'\\mu_1, \\dots, \\mu_k'}</MathFormula>
              , and the cluster of point <MathFormula>{'i'}</MathFormula>{' '}
              <MathFormula>{'c(i)'}</MathFormula>. Inertia is:
            </p>
            <MathFormula block>
              {'J = \\sum_{i=1}^{n} \\lVert x_i - \\mu_{c(i)} \\rVert^2'}
            </MathFormula>
            <p>
              <strong>Assign step.</strong> Keep the centroids fixed and pick
              the closest one for each point:
            </p>
            <MathFormula block>
              {'c(i) = \\arg\\min_{j} \\lVert x_i - \\mu_j \\rVert^2'}
            </MathFormula>
            <p>
              <strong>Update step.</strong> Keep the assignments fixed. If{' '}
              <MathFormula>{'S_j'}</MathFormula> is the set of points in
              cluster <MathFormula>{'j'}</MathFormula>, the new centroid is
              their mean:
            </p>
            <MathFormula block>
              {'\\mu_j = \\frac{1}{|S_j|} \\sum_{i \\in S_j} x_i'}
            </MathFormula>
            <p>
              Why the mean? Take the derivative of{' '}
              <MathFormula>{'\\sum_{i \\in S_j} \\lVert x_i - \\mu \\rVert^2'}</MathFormula>{' '}
              with respect to <MathFormula>{'\\mu'}</MathFormula> and set it to
              zero: <MathFormula>{'-2\\sum_{i \\in S_j}(x_i - \\mu) = 0'}</MathFormula>
              , so <MathFormula>{'\\mu'}</MathFormula> is the average. Each
              step lowers <MathFormula>{'J'}</MathFormula> or keeps it equal, so
              k-means always stops. It stops at a <em>local</em> minimum, which
              is not always the best one.
            </p>
          </MathReveal>

          <QuickCheck
            question="After an update step, the score is 120. What can the score be after the next assign step?"
            options={[
              {
                text: '135 — points that switch group can make it worse.',
                feedback:
                  'A point only switches if the new centroid is closer. A shorter distance can only lower its part of the score.',
              },
              {
                text: '120 or less.',
                correct: true,
                feedback:
                  'Each point picks its nearest centroid, so no distance grows. If nothing switches, it stays at 120 and k-means stops.',
              },
              {
                text: 'Always exactly 0 at the end.',
                feedback:
                  'Zero would mean every point sits exactly on a centroid. That only happens when k is at least the number of distinct points.',
              },
            ]}
          />
        </ExplainerSection>

        <ExplainerSection id="bad-starts" title="Bad starts">
          <p>
            k-means always stops, but it does not always find the best answer.
            Where it ends depends on where the centroids start. If two seeds
            start inside the same group, they split that group between them.
            Meanwhile one centroid must cover two real groups. Neither rule can
            fix this: nobody is ever closer to a far-away centroid, so nobody
            switches.
          </p>

          <StartComparison />

          <p>Two standard fixes, used together in almost every library:</p>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <KeyTerm definition="A way to choose starting centroids for k-means. The first is a random point; each next one is picked at random, with far-away points much more likely to be picked.">
                k-means++
              </KeyTerm>{' '}
              picks seeds that are spread out. The first seed is a random
              point. Each next seed is also a random point, but points far from
              the seeds so far are much more likely to be picked.
            </li>
            <li>
              <strong>Restarts.</strong> Run k-means several times from
              different seeds and keep the run with the lowest inertia.
              Libraries such as scikit-learn have a setting for this
              (<code>n_init</code>).
            </li>
          </ul>

          <QuickCheck
            question="You run k-means 10 times from different seeds and get 10 different answers. Which one do you keep?"
            options={[
              {
                text: 'The one that took the most rounds, because it worked hardest.',
                feedback:
                  'The number of rounds says nothing about quality. A bad start can take many rounds and still get stuck.',
              },
              {
                text: 'The one with the lowest inertia.',
                correct: true,
                feedback:
                  'Inertia is the score k-means tries to lower. With the same k, lower inertia means tighter groups.',
              },
              {
                text: 'The first one; the others are just noise.',
                feedback:
                  'The first run is no more trustworthy than the others. Any one run can get stuck.',
              },
            ]}
          />
        </ExplainerSection>

        <ExplainerSection id="choosing-k" title="Choosing k">
          <p>
            So far we told k-means to find 4 groups. In real data you usually
            do not know k. Can we use inertia to choose it?
          </p>
          <p>
            Not directly. More centroids always give a lower inertia. With 86
            centroids, every customer would get their own, and the inertia
            would be 0. That is a perfect score and a useless answer.
          </p>
          <p>
            Instead, look at how much each extra group <em>helps</em>. Plot the
            best inertia for k = 1, 2, 3 and so on. The curve falls fast while
            each new centroid splits a real group, then flattens once new
            centroids only chop real groups into pieces. The bend is called the{' '}
            <KeyTerm definition="The point on a plot of inertia against k where the curve bends and flattens. Adding groups past it helps much less.">
              elbow
            </KeyTerm>
            .
          </p>

          <ElbowExplorer />

          <ExplainerCallout variant="note" title="The elbow is a rule of thumb">
            <p>
              On this data the elbow is sharp, because we made the groups
              clear. Real data often gives a smooth curve with no obvious bend.
              Then people also use other measures (such as the silhouette
              score) or simply ask: how many groups can the business use? Four
              email campaigns may be fine; forty is not.
            </p>
          </ExplainerCallout>

          <QuickCheck
            question="Why can't you just pick the k with the lowest inertia?"
            options={[
              {
                text: 'Because inertia goes up when k is too big.',
                feedback:
                  'It is the other way round. With the best seeds, more centroids never make inertia go up.',
              },
              {
                text: 'Because the largest k always wins: one centroid per point gives inertia 0.',
                correct: true,
                feedback:
                  'Inertia always rewards more groups. You need a rule, like the elbow, that asks whether one more group is worth it.',
              },
              {
                text: 'Because inertia can only be calculated for k = 4.',
                feedback:
                  'Inertia works for any k. The elbow plot shows it for k = 1 to 8.',
              },
            ]}
          />
        </ExplainerSection>

        <ExplainerSection id="limits" title="Where k-means struggles">
          <p>
            k-means has a built-in picture of what a group looks like: a round
            blob around a center. The border between two clusters is always a
            straight line, exactly halfway between the two centroids. That
            works well for blobs. It fails for other shapes.
          </p>

          <MoonsFailure />

          <ul className="list-disc space-y-2 pl-6">
            <li>
              <strong>Curved or stretched groups</strong> get cut by straight
              borders, as above.
            </li>
            <li>
              <strong>Outliers</strong> pull centroids toward them, because the
              mean listens to every point. One customer who spends 100 times
              more than everyone else moves a centroid a long way.
            </li>
            <li>
              <strong>Features on different scales</strong> distort distances.
              If spend were in dollars (0–500) and visits in counts (0–10),
              spend would decide everything. Scale features first.
            </li>
            <li>
              <strong>You must choose k.</strong> The elbow helps, but it is a
              judgment call.
            </li>
          </ul>
          <p>
            The next lesson shows two methods that do not assume round groups.
            With hierarchical clustering you choose the number of groups after
            you see the result. DBSCAN finds the number of groups on its own.
          </p>
        </ExplainerSection>

        <ExplainerSection id="recap" title="Recap">
          <Recap
            items={[
              'Explain the difference between supervised and unsupervised learning.',
              'Run k-means by hand: assign every point to its nearest centroid, move each centroid to the mean, repeat.',
              'Explain inertia, and why k-means always stops (but not always at the best answer).',
              'Avoid bad starts with k-means++ and restarts.',
              'Use an elbow plot to choose k, and know its limits.',
              'Spot data where k-means will fail: curved groups, outliers, unscaled features.',
            ]}
            nextSlug="hierarchical-clustering-and-dbscan"
          />
        </ExplainerSection>
      </ExplainerArticle>
    </div>
  )
}
