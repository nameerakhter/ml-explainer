import { createFileRoute } from '@tanstack/react-router'

import CompareExplorer from './-components/compare-explorer'
import NeighborGraph from './-components/neighbor-graph'
import PerplexityExplorer from './-components/perplexity-explorer'
import SeedExplorer from './-components/seed-explorer'
import { NEIGHBORS, PCA_NEIGHBORS_KEPT, PCA_SPREAD_KEPT, percent, TRUE_GEOMETRY } from './-components/songs'

import {
  Analogy,
  KeyIdea,
  KeyTerm,
  LessonLayout,
  LessonLink,
  LessonSection,
  MathReveal,
  Note,
  QuickCheck,
  Tex,
  Warning,
} from '@/components/lesson'

export const Route = createFileRoute('/_app/t-sne-and-umap/')({
  head: () => ({
    meta: [{ title: 't-SNE & UMAP — ML Explainer' }],
  }),
  component: TsneUmapPage,
})

function TsneUmapPage() {
  return (
    <LessonLayout
      slug="t-sne-and-umap"
      recap={[
        'Say why a straight projection such as PCA can pile different groups on top of each other.',
        'Explain t-SNE: turn distances into neighbor chances, then move map points until the map’s chances match.',
        'Use perplexity as a rough “how many neighbors” knob, and try several values.',
        'Refuse to read group sizes, gaps between groups, or axes on a t-SNE map.',
        'Describe UMAP in two steps: build a neighbor graph, then lay it out in 2D.',
      ]}
    >
      <LessonSection id="the-question" title="How do you draw ten numbers?">
        <p>
          A music app describes every song with 10 numbers: tempo, loudness and
          eight others. You want one picture where similar songs sit together.
          A page has only two directions. Where should each song go?
        </p>
        <p>
          Our running example is 120 invented songs from five genres. We made
          the numbers with a random generator, so we know the true groups. The
          colors and shapes show them. The methods never see them.
        </p>
        <p>
          Squashing many numbers into a few is called{' '}
          <KeyTerm id="dimensionality-reduction">dimensionality reduction</KeyTerm>. You met one way in{' '}
          <LessonLink slug="pca">principal component analysis (PCA)</LessonLink>: find the two directions where the data
          spreads most, and look at the shadow of the data on them.
        </p>
        <Analogy title="A shadow or a seating plan">
          <p>
            PCA is like a shadow of a 3D object on a wall. It is faithful to big
            shapes, but things at different depths can land on the same spot.
          </p>
          <p>
            <KeyTerm id="t-sne">t-SNE</KeyTerm> is like a seating plan for a
            wedding. You do not care about the exact distance between any two
            guests. You only want friends at the same table.
          </p>
        </Analogy>
      </LessonSection>

      <LessonSection id="pca-vs-tsne" title="Shadow against seating plan">
        <p>
          For each song, we list its {NEIGHBORS} most similar songs using all 10
          numbers. A good map keeps those songs close. The score under the
          pictures is the share of these neighbors that each map keeps.
        </p>
        <CompareExplorer />
        <p>
          PCA’s two directions hold {percent(PCA_SPREAD_KEPT)} of the spread in
          this data. That sounds high. Yet some genres sit on top of each other,
          and only {percent(PCA_NEIGHBORS_KEPT)} of the true neighbors survive.
          Much of the spread comes from Metal being far away. The differences
          between the other genres need more than two straight directions.
        </p>
        <p>
          t-SNE does not use straight directions. It puts every song somewhere
          on the page and keeps adjusting. Even then it cannot keep every
          neighbor: ten dimensions do not fit into two without losses.
        </p>
        <QuickCheck
          question="Why does PCA put some genres on top of each other here?"
          options={[
            {
              label: 'It can only take a flat shadow, and in two directions some groups line up behind each other.',
              correct: true,
              feedback: 'Yes. PCA picks the best two straight directions, and they are not enough to separate five groups.',
            },
            {
              label: 'PCA does not know the genre labels, so it mixes them on purpose.',
              feedback: 't-SNE does not know the labels either, and it separates the groups.',
            },
            {
              label: 'PCA ran for too few steps.',
              feedback: 'PCA has no steps to run. It computes its answer directly.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="how-it-works" title="How t-SNE works">
        <p>t-SNE (short for t-distributed stochastic neighbor embedding) does four things.</p>
        <ol>
          <li>
            <strong>Ask each song who its neighbors are.</strong> In the 10D
            data, each song gives every other song a chance of being picked as
            its neighbor. Close songs get a high chance. Far songs get almost
            none.
          </li>
          <li>
            <strong>Scatter points at random</strong> on a blank page, one per
            song.
          </li>
          <li>
            <strong>Compute the same kind of chances on the page.</strong>
          </li>
          <li>
            <strong>Move the points</strong> so the page chances match the data
            chances. Real neighbors pull together. Points that are too close by
            mistake push apart. Repeat many times.
          </li>
        </ol>
        <p>
          The moving step is{' '}
          <LessonLink slug="gradient-descent">gradient descent</LessonLink>.
          What changes here are not the weights of a model but the positions of
          the points. At the start, the pull is made extra strong for a while so
          groups can form. This trick is called early exaggeration.
        </p>
        <MathReveal
          steps={[
            {
              tex: 'p_{j\\mid i} = \\frac{\\exp\\!\\left(-\\lVert x_i - x_j\\rVert^2 / 2\\sigma_i^2\\right)}{\\sum_{k\\neq i}\\exp\\!\\left(-\\lVert x_i - x_k\\rVert^2 / 2\\sigma_i^2\\right)}',
              explain: (
                <>
                  The chance that song <Tex>i</Tex> picks song <Tex>j</Tex>.{' '}
                  <Tex>x</Tex> is a song’s list of 10 numbers. The bell curve has
                  width <Tex>{'\\sigma_i'}</Tex>, chosen separately for each
                  song.
                </>
              ),
            },
            {
              tex: 'p_{ij} = \\frac{p_{j\\mid i} + p_{i\\mid j}}{2n}',
              explain: 'Average the two directions, so the pair has one number. n is the number of songs.',
            },
            {
              tex: 'q_{ij} = \\frac{(1+\\lVert y_i - y_j\\rVert^2)^{-1}}{\\sum_{k\\neq l}(1+\\lVert y_k - y_l\\rVert^2)^{-1}}',
              explain:
                'The same idea on the map, where y is a 2D position. This curve (Student’s t) has a long tail: moderately different songs can sit quite far apart. That eases the crowding of many dimensions into two.',
            },
            {
              tex: '\\text{mismatch} = \\sum_{i\\neq j} p_{ij}\\,\\log\\frac{p_{ij}}{q_{ij}}',
              explain:
                'This is the KL divergence. It is 0 when the two sets of chances are equal. It punishes putting real neighbors far apart much more than putting strangers close.',
            },
            {
              tex: '\\frac{\\partial\\,\\text{mismatch}}{\\partial y_i} = 4\\sum_j (p_{ij}-q_{ij})\\,\\frac{y_i-y_j}{1+\\lVert y_i-y_j\\rVert^2}',
              explain:
                'The slope for point i. Step against it. Where p is bigger than q, point i is pulled toward j. Where q is bigger, it is pushed away.',
            },
          ]}
        >
          <p>
            In words: measure who is near whom in the data, then nudge the map
            until it tells the same story.
          </p>
        </MathReveal>
        <QuickCheck
          question="Two songs are very similar in the data but far apart on the map. What happens next?"
          options={[
            {
              label: 'They pull toward each other.',
              correct: true,
              feedback: 'Yes. Their data chance p is bigger than their map chance q, so the step brings them closer.',
            },
            {
              label: 'Their 10 numbers are changed to match the map.',
              feedback: 'The data never changes. Only the map positions move.',
            },
            {
              label: 'One of them is removed as an outlier.',
              feedback: 't-SNE keeps every point.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="perplexity" title="Perplexity: how many neighbors?">
        <p>
          The width of each bell curve is set by one knob you choose,{' '}
          <KeyTerm id="perplexity">perplexity</KeyTerm>. Read it as “how many
          neighbors each point pays attention to”. It is a soft count, not an
          exact one. Common values are 5 to 50, and it must be smaller than the
          number of points.
        </p>
        <PerplexityExplorer />
        <Note>
          <p>
            No setting is correct for every data set. Try several. Trust only
            what stays the same across them.
          </p>
        </Note>
        <QuickCheck
          question="At perplexity 2, one genre splits into several islands. What is the best reading?"
          options={[
            {
              label: 'Each point looked at too few neighbors, so these islands are probably not real.',
              correct: true,
              feedback: 'Yes. The groups were generated as single clouds. The islands come from the setting.',
            },
            {
              label: 'The genre really has several sub-genres.',
              feedback: 'We generated each genre as one random cloud. There are no sub-genres in this data.',
            },
            {
              label: 't-SNE is broken at this setting.',
              feedback: 'The code does exactly what you asked: keep only very local links.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="what-not-to-read" title="What not to read into the map">
        <p>
          We know the truth about these songs. The Jazz songs vary about{' '}
          {TRUE_GEOMETRY.sizeRatio.toFixed(0)} times as much as the Lullabies.
          Metal is about {TRUE_GEOMETRY.metalRatio.toFixed(1)} times farther
          from the other genres than they are from each other. Does the map show
          this?
        </p>
        <SeedExplorer />
        <Warning title="Do not read these from a t-SNE map">
          <ul>
            <li>
              <strong>Group size.</strong> t-SNE widens tight groups and shrinks
              loose ones.
            </li>
            <li>
              <strong>Gaps between groups.</strong> A far group may be drawn
              close, and the order of neighbors among groups can change.
            </li>
            <li>
              <strong>Axes, directions and rotation.</strong> “Left” and “up”
              mean nothing.
            </li>
            <li>
              <strong>Groups on their own.</strong> A small perplexity can draw
              islands in data that has none. Check them with the original
              numbers.
            </li>
          </ul>
        </Warning>
        <p>
          What you can use: points that sit together are usually similar. That
          makes t-SNE good for exploring data and forming questions. Standard
          t-SNE also gives no rule for placing a new song on an existing map.
        </p>
        <QuickCheck
          question="On a t-SNE map, group A looks twice as wide as group B. What can you conclude?"
          options={[
            {
              label: 'Nothing about their real spread. Measure it in the original data.',
              correct: true,
              feedback: 'Yes. The map sets each neighborhood’s scale separately, so width is not preserved.',
            },
            {
              label: 'Group A varies twice as much as group B.',
              feedback: 'The playground above shows a real 3 times difference drawn as much less, or as none.',
            },
            {
              label: 'Group A has twice as many points.',
              feedback: 'Width is not a count. Here every group has 24 songs.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="umap" title="UMAP: the same goal, a graph first">
        <p>
          <KeyTerm id="umap">UMAP</KeyTerm> (uniform manifold approximation and
          projection) also tries to keep neighbors together. It is newer, from
          2018; t-SNE is from 2008. The idea has two steps.
        </p>
        <ol>
          <li>
            <strong>Build a </strong>
            <KeyTerm id="neighbor-graph">neighbor graph</KeyTerm>. Join each
            point to its nearest neighbors. Each link gets a strength: closer
            means stronger.
          </li>
          <li>
            <strong>Lay the graph out in 2D.</strong> Treat links like springs
            that pull, and let unlinked points push each other away. Adjust until
            the flat layout’s links resemble the original ones.
          </li>
        </ol>
        <NeighborGraph />
        <p>
          With few neighbors, the three blobs are separate pieces, so nothing in
          the graph says how far apart they are. Each blob here has 12 points,
          so from 12 neighbors on, every point must also link outside its blob.
        </p>
        <Note title="What this page does not do">
          <p>
            We built a real t-SNE above, but not a real UMAP. UMAP’s link
            strengths and layout rule have more parts than this picture shows.
          </p>
        </Note>
        <KeyIdea title="t-SNE or UMAP?">
          <ul>
            <li>UMAP is usually much faster on large data sets.</li>
            <li>UMAP can place new points on an existing map.</li>
            <li>
              UMAP is often said to keep the overall arrangement better. This
              depends heavily on settings and on the starting layout.
            </li>
            <li>
              The warnings above still apply. Do not read sizes or gaps from a
              UMAP map either.
            </li>
          </ul>
        </KeyIdea>
        <QuickCheck
          question="What does UMAP build before it draws anything?"
          options={[
            {
              label: 'A graph that links each point to its near neighbors.',
              correct: true,
              feedback: 'Yes. The 2D layout is then adjusted to match that graph.',
            },
            {
              label: 'The two directions of largest spread.',
              feedback: 'That is PCA.',
            },
            {
              label: 'A labeled example of each group.',
              feedback: 'Basic UMAP uses no labels, like PCA and t-SNE.',
            },
          ]}
        />
      </LessonSection>
    </LessonLayout>
  )
}
