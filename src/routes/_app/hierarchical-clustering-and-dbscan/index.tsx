import { createFileRoute } from '@tanstack/react-router'

import DbscanExplorer from './-components/dbscan-explorer'
import DendrogramExplorer from './-components/dendrogram-explorer'
import LinkageDiagram from './-components/linkage-diagram'

import {
  Analogy,
  KeyTerm,
  LessonLayout,
  LessonSection,
  MathReveal,
  QuickCheck,
} from '@/components/lesson'
import { LessonRef } from '@/lib/ml/lesson-ref'

export const Route = createFileRoute('/_app/hierarchical-clustering-and-dbscan/')({
  head: () => ({
    meta: [{ title: 'Hierarchical clustering & DBSCAN — ML Explainer' }],
  }),
  component: HierarchicalDbscanPage,
})

function HierarchicalDbscanPage() {
  return (
    <LessonLayout
      slug="hierarchical-clustering-and-dbscan"
      recap={[
        'Build a dendrogram by merging the two closest groups, again and again.',
        'Cut a dendrogram to get any number of groups, and spot a natural cut from a big gap.',
        'Explain single, complete and average linkage, and when single linkage chains.',
        'Run DBSCAN in your head: core, border and noise points from eps and minPts.',
        'Tune eps with the sorted reach-distance plot.',
        'Choose between k-means, hierarchical clustering and DBSCAN for a data set.',
      ]}
    >
        <LessonSection id="the-question" title="Crowds are not round">
          <p>
            You run a music festival. Every phone in the park sends its
            location now and then, so you have thousands of GPS dots. You want
            to know: where are the crowds? Where should you send more staff,
            water and bins?
          </p>
          <p>
            Real crowds do not look like neat round blobs. People walk along
            curved paths. They stand in a ring around a stage. A few wander
            alone. And nobody tells you in advance how many crowds there are.
          </p>
          <p>
            In <LessonRef slug="k-means">k-means</LessonRef> you saw two
            weak spots: you must choose k first, and every group is assumed to
            be round. There is a third: k-means puts every point in some group,
            even a lone wanderer far from everyone else. This lesson covers two
            methods that fix some of these:
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <strong>Hierarchical clustering</strong> builds a whole tree of
              groups. You choose how many groups <em>after</em> seeing the
              tree.
            </li>
            <li>
              <strong>DBSCAN</strong> finds crowds of any shape, decides how
              many there are by itself, and labels loners as noise.
            </li>
          </ul>
        </LessonSection>

        <LessonSection id="hierarchical" title="A family tree of groups">
          <Analogy title="Friends finding each other">
            <p>
              At the start of the festival, everyone stands alone. The two
              people standing closest together say hi and become a pair. Then
              the next closest two (people or groups) join up. Then the next.
              Small groups merge into bigger ones, until the whole park is one
              big group. If you write down every merge, you get a family tree.
            </p>
          </Analogy>
          <p>
            That is{' '}
            <KeyTerm id="hierarchical-clustering">hierarchical clustering</KeyTerm>{' '}
            (the bottom-up kind, also called agglomerative clustering). The
            steps:
          </p>
          <ol className="list-decimal space-y-2 pl-6">
            <li>Start with every point as its own group.</li>
            <li>Find the two groups that are closest together, and merge them.</li>
            <li>Repeat until only one group is left.</li>
          </ol>
          <p>
            The tree of merges is called a{' '}
            <KeyTerm id="dendrogram">dendrogram</KeyTerm>{' '}
            (from the Greek word for tree). Each join in the tree is drawn at
            the height where the merge happened, so a high join means the two
            groups were far apart.
          </p>
        </LessonSection>

        <LessonSection id="dendrogram" title="Cut the tree">
          <p>
            We start small: 14 food stalls on the festival map. To get groups
            from the tree, draw a horizontal line across it. Every branch below
            the line is a finished merge. Every branch the line crosses is a
            separate group. A low cut gives many small groups; a high cut gives
            a few big ones.
          </p>

          <DendrogramExplorer />

          <p>
            Look for a big vertical gap in the tree: a range of heights where
            no merges happen. Cutting anywhere in that gap gives the same
            groups, so they are a natural answer. Here, with average linkage,
            the gap runs from about 1.5 to 3.5 and gives 5 groups: four food
            courts and a lemonade stand on its own in the middle.
          </p>

          <QuickCheck
            question="You cut a dendrogram and get 6 groups. You move the cut line higher. What can happen?"
            options={[
              {
                label: 'You get 6 or fewer groups.',
                correct: true,
                feedback:
                  'A higher line lets more merges count, and merges only join groups. So the count can stay the same or go down, never up.',
              },
              {
                label: 'You might get more groups.',
                feedback:
                  'Moving up only adds merges. A merge joins two groups into one, so the number of groups can never grow.',
              },
              {
                label: 'The groups are recomputed from scratch, so anything can happen.',
                feedback:
                  'The tree is built once. Cutting it at a new height reuses the same merges, which is why the groups are nested.',
              },
            ]}
          />
        </LessonSection>

        <LessonSection id="linkage" title="Distance between groups">
          <p>
            Step 2 says &quot;merge the two closest groups&quot;. Between two
            single stalls, distance is clear. But how far apart are two
            <em> groups</em> of stalls? There are several answers, called{' '}
            <KeyTerm id="linkage">linkage</KeyTerm>{' '}
            rules.
          </p>

          <LinkageDiagram />

          <ul className="list-disc space-y-2 pl-6">
            <li>
              <strong>Single linkage</strong> (closest pair) can follow long,
              thin, curved shapes. But it can also chain: two separate groups
              merge early if one bridge of points connects them.
            </li>
            <li>
              <strong>Complete linkage</strong> (farthest pair) prefers
              compact, round groups of similar size.
            </li>
            <li>
              <strong>Average linkage</strong> sits between the two. It is a
              common default.
            </li>
          </ul>

          <MathReveal
            steps={[
              {
                tex: 'd_{\\text{single}}(A,B) = \\min_{a \\in A,\\, b \\in B} d(a,b)',
                explain:
                  'For groups A and B, with d(a, b) the distance between two points. Single linkage takes the smallest distance across the two groups.',
              },
              {
                tex: 'd_{\\text{complete}}(A,B) = \\max_{a \\in A,\\, b \\in B} d(a,b)',
                explain: 'Complete linkage takes the largest distance across the two groups.',
              },
              {
                tex: 'd_{\\text{average}}(A,B) = \\frac{1}{|A|\\,|B|} \\sum_{a \\in A} \\sum_{b \\in B} d(a,b)',
                explain: 'Average linkage takes the mean over all pairs.',
              },
            ]}
          >
            <p>
              In words: single linkage takes the smallest distance between any
              member of one group and any member of the other. Complete takes
              the largest. Average takes the mean over all pairs.
            </p>
            <p>
              The simple algorithm compares every pair of groups at every step.
              It needs the distance between every pair of points, so memory
              grows with n². With 100,000 points that is about 5 billion pairs.
              Hierarchical clustering is best for small and medium data sets.
            </p>
          </MathReveal>

          <QuickCheck
            question="Two dense groups are joined by a thin bridge of points. Which linkage is most likely to merge them too early?"
            options={[
              {
                label: 'Single linkage',
                correct: true,
                feedback:
                  'Single linkage only looks at the closest pair. The bridge gives a short hop between the groups, so they look close.',
              },
              {
                label: 'Complete linkage',
                feedback:
                  'Complete linkage looks at the farthest pair. The far ends of two big groups are far apart, so it waits.',
              },
              {
                label: 'All linkages give the same tree.',
                feedback:
                  'Try the linkage buttons in the widget above: the merge heights change, and on harder data the groups change too.',
              },
            ]}
          />
        </LessonSection>

        <LessonSection id="dbscan" title="DBSCAN: follow the crowd">
          <p>
            Now the full GPS data: hundreds of pings. Hierarchical clustering
            would work, but there is a method built for this kind of map.{' '}
            <KeyTerm id="dbscan">DBSCAN</KeyTerm>{' '}
            (Ester and colleagues, 1996) defines a crowd as a place where
            people stand densely, and follows that density wherever it goes.
          </p>

          <Analogy title="Arm's reach">
            <p>
              Each person stretches out their arms. If at least 5 people
              (counting themselves) are within arm&apos;s reach, they are
              <em> in the thick of a crowd</em>. People in the thick of a crowd
              pass the crowd on to everyone they can reach. Someone at the edge
              who is reached, but has fewer people around them, is still part
              of the crowd. Someone nobody reaches is alone.
            </p>
          </Analogy>

          <p>DBSCAN has two knobs:</p>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <strong>eps</strong> (epsilon): the reach, the radius of the
              circle around each point.
            </li>
            <li>
              <strong>minPts</strong>: how many points (including the point
              itself) must be inside that circle to count as dense.
            </li>
          </ul>
          <p>Every point then gets one of three roles:</p>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              A{' '}
              <KeyTerm id="core-point">core point</KeyTerm>{' '}
              has at least minPts points within eps.
            </li>
            <li>
              A{' '}
              <KeyTerm id="border-point">border point</KeyTerm>{' '}
              is not core, but lies within eps of a core point.
            </li>
            <li>
              A{' '}
              <KeyTerm id="noise-point">noise point</KeyTerm>{' '}
              is everything else. It belongs to no cluster.
            </li>
          </ul>
          <p>
            A cluster is a chain of core points that can reach each other, plus
            the border points they reach. Because the chain can bend, a
            cluster can take any shape.
          </p>

          <QuickCheck
            question="minPts is 5. A ping has 4 pings within eps, itself included. One of the others is a core point. What role does this ping get?"
            options={[
              {
                label: 'Core point',
                feedback:
                  'A core point needs at least minPts = 5 pings within eps, itself included. This one has only 4.',
              },
              {
                label: 'Border point',
                correct: true,
                feedback:
                  'It is not dense enough to be core, but a core point is within its reach. So it joins that core point’s cluster as a border point.',
              },
              {
                label: 'Noise point',
                feedback:
                  'Noise is only for pings that no core point reaches. This ping has a core point within eps.',
              },
            ]}
          />
        </LessonSection>

        <LessonSection id="dbscan-play" title="Tune eps and minPts">
          <p>
            The defaults below are too strict, so the walkways break into many
            pieces. Try to find settings that see the two walkways as two
            crowds.
          </p>

          <DbscanExplorer />

          <p>What you probably noticed:</p>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <strong>eps too small:</strong> almost nobody is dense, so most
              pings are noise and crowds break into pieces.
            </li>
            <li>
              <strong>eps too big:</strong> the circles bridge the gaps between
              crowds, and everything melts into one cluster.
            </li>
            <li>
              <strong>minPts</strong> works the other way: raising it makes the
              rule for &quot;dense&quot; stricter.
            </li>
          </ul>
          <p>
            Rules of thumb: start with minPts at about twice the number of
            features (here 2 × 2 = 4). Then plot the sorted reach distances,
            as in the small chart above, and set eps near the bend. DBSCAN
            struggles when crowds have very different densities, because one
            eps cannot fit both a packed crowd and a loose one.
          </p>

          <MathReveal
            steps={[
              {
                tex: 'N_\\varepsilon(p) = \\{\\, q : d(p, q) \\le \\varepsilon \\,\\}',
                explain: 'The eps-neighborhood of a point p is the set of points within distance eps.',
              },
              {
                tex: '|N_\\varepsilon(p)| \\ge \\text{minPts}',
                explain:
                  'p is a core point if this holds. Pick any core point not yet in a cluster and start a new cluster. Add every point in its neighborhood. For each added point that is also core, add its neighborhood too. Repeat until nothing new is added. Points never added to any cluster are noise.',
              },
            ]}
          >
            <p>
              In words: DBSCAN looks at the eps-circle of every point, marks the
              core points, then grows each cluster from a core point by adding
              everything it reaches, and repeating from every new core point it
              finds.
            </p>
            <p>
              One honest detail: a border point within reach of two different
              clusters joins whichever cluster reaches it first. So border
              points can depend on the order of the data. Core points and noise
              never do.
            </p>
          </MathReveal>

          <QuickCheck
            question="DBSCAN put every ping into one giant cluster. Which change is most likely to split it into real crowds?"
            options={[
              {
                label: 'Lower eps',
                correct: true,
                feedback:
                  'A smaller reach stops the circles from bridging the gaps between crowds, so the chains of core points break apart.',
              },
              {
                label: 'Raise eps',
                feedback:
                  'A bigger reach bridges even more gaps. Everything stays in one cluster.',
              },
              {
                label: 'Lower minPts',
                feedback:
                  'A lower minPts makes it easier to be a core point, so even more pings connect. That keeps everything merged.',
              },
            ]}
          />
        </LessonSection>

        <LessonSection id="which-one" title="Which method when?">
          <div className="border-border overflow-x-auto rounded-xl border">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="p-2  sm:px-3 font-semibold" scope="col" />
                  <th className="p-2  sm:px-3 font-semibold" scope="col">k-means</th>
                  <th className="p-2  sm:px-3 font-semibold" scope="col">Hierarchical</th>
                  <th className="p-2  sm:px-3 font-semibold" scope="col">DBSCAN</th>
                </tr>
              </thead>
              <tbody className="divide-border divide-y">
                <tr>
                  <th className="p-2  sm:px-3 font-medium" scope="row">Choose number of groups?</th>
                  <td className="p-2  sm:px-3">Yes, before (k)</td>
                  <td className="p-2  sm:px-3">Yes, after (the cut)</td>
                  <td className="p-2  sm:px-3">No</td>
                </tr>
                <tr>
                  <th className="p-2  sm:px-3 font-medium" scope="row">Group shapes</th>
                  <td className="p-2  sm:px-3">Round blobs</td>
                  <td className="p-2  sm:px-3">Depends on linkage</td>
                  <td className="p-2  sm:px-3">Any shape</td>
                </tr>
                <tr>
                  <th className="p-2  sm:px-3 font-medium" scope="row">Outliers</th>
                  <td className="p-2  sm:px-3">Forced into a group</td>
                  <td className="p-2  sm:px-3">End up as tiny groups</td>
                  <td className="p-2  sm:px-3">Labeled as noise</td>
                </tr>
                <tr>
                  <th className="p-2  sm:px-3 font-medium" scope="row">Knobs</th>
                  <td className="p-2  sm:px-3">k</td>
                  <td className="p-2  sm:px-3">Linkage, cut height</td>
                  <td className="p-2  sm:px-3">eps, minPts</td>
                </tr>
                <tr>
                  <th className="p-2  sm:px-3 font-medium" scope="row">Big data</th>
                  <td className="p-2  sm:px-3">Fast</td>
                  <td className="p-2  sm:px-3">Slow (all pairs)</td>
                  <td className="p-2  sm:px-3">Fast with a spatial index</td>
                </tr>
              </tbody>
            </table>
          </div>

          <p>
            All three use distances, so all three need features on similar
            scales (see{' '}
            <LessonRef slug="feature-scaling">feature scaling</LessonRef>).
            And none of them is &quot;right&quot; on its own. Unsupervised
            results are suggestions. Always look at the groups and ask if they
            make sense for your problem.
          </p>

          <QuickCheck
            question="Your data has a few strange outliers that you want flagged, and the groups have odd shapes. Which method fits best?"
            options={[
              {
                label: 'k-means',
                feedback:
                  'k-means puts every point in a group, outliers included, and assumes round groups.',
              },
              {
                label: 'DBSCAN',
                correct: true,
                feedback:
                  'DBSCAN follows dense regions of any shape and labels isolated points as noise.',
              },
              {
                label: 'Hierarchical clustering with complete linkage',
                feedback:
                  'Complete linkage prefers compact, round groups. Outliers would show up as tiny groups at best, not as noise.',
              },
            ]}
          />
        </LessonSection>
    </LessonLayout>
  )
}
