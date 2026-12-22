import { createFileRoute } from '@tanstack/react-router'

import BanditDemo from './-components/bandit-demo'
import HandPlay from './-components/hand-play'
import QLab from './-components/q-lab'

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

export const Route = createFileRoute('/_app/reinforcement-learning/')({
  head: () => ({
    meta: [{ title: 'Reinforcement learning — ML Explainer' }],
  }),
  component: ReinforcementLearningPage,
})

function ReinforcementLearningPage() {
  return (
    <LessonLayout
      slug="reinforcement-learning"
      recap={[
        'Name the parts: agent, environment, state, action, reward, episode, policy.',
        'Explain why an agent must sometimes explore instead of always picking what looks best.',
        'Read a Q-table: one number per square and move, meaning “how much reward can I expect?”.',
        'Describe the Q-learning update: move the old number part of the way toward reward + discounted best next value.',
        'Say what the learning rate α, the discount γ and the exploration rate ε each change.',
      ]}
    >
      <LessonSection id="trial-and-error" title="Learning with no answer key">
        <p>
          How do you teach a dog to sit? You cannot explain it. You wait, and when the dog
          happens to sit, you give a treat. After many tries, the dog sits on purpose.
        </p>
        <p>
          In earlier lessons, such as{' '}
          <LessonLink slug="what-is-ml">what is machine learning</LessonLink> and{' '}
          <LessonLink slug="linear-regression">linear regression</LessonLink>, the data came
          with the right answers. Now there are none. The computer only hears “good” or
          “bad” after it acts. This is{' '}
          <KeyTerm id="reinforcement-learning">reinforcement learning</KeyTerm>.
        </p>
        <p>Our running example is a small robot in a maze. These words describe it:</p>
        <ul>
          <li>
            The <KeyTerm id="agent">agent</KeyTerm> is the learner: the robot. The{' '}
            <KeyTerm id="environment">environment</KeyTerm> is everything it acts in: the maze.
          </li>
          <li>
            The <KeyTerm id="state">state</KeyTerm> is the situation now: which square the robot
            is on.
          </li>
          <li>
            An <KeyTerm id="action">action</KeyTerm> is a choice: up, down, left or right.
          </li>
          <li>
            The <KeyTerm id="reward">reward</KeyTerm> is the number that comes back. Here the
            goal gives +10, the pit gives −10 and every other move gives −0.1 (think of it as
            battery used).
          </li>
          <li>
            One try, from the start until the goal or the pit, is an{' '}
            <KeyTerm id="episode">episode</KeyTerm>.
          </li>
        </ul>
      </LessonSection>

      <LessonSection id="by-hand" title="Play it yourself first">
        <p>
          Before a computer learns the maze, walk it yourself. You can see the whole map. The
          agent will not: it only learns what a move does by trying it.
        </p>
        <HandPlay />
        <p>
          Your aim was not to get one big reward once. It was to get the largest{' '}
          <em>total</em> reward. A short route beats a long one because every move costs 0.1.
        </p>
        <QuickCheck
          question="Route 1 reaches the goal in 8 moves. Route 2 reaches it in 12 moves. Which total reward is higher?"
          options={[
            {
              label: 'Route 1, with 9.3 against 8.9.',
              correct: true,
              feedback:
                'Yes. The last move gives +10. The moves before it cost 0.1 each: 10 − 7 × 0.1 = 9.3 and 10 − 11 × 0.1 = 8.9.',
            },
            {
              label: 'They are equal, because both reach the goal.',
              feedback: 'Both get +10 at the end, but route 2 pays for 4 extra moves.',
            },
            {
              label: 'Route 2, because it collects more rewards.',
              feedback: 'The extra rewards are negative (−0.1 each), so more moves lower the total.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="explore-exploit" title="Try something new, or use what you know?">
        <p>
          You have a favourite restaurant. Do you go there again, or try the new place? The new
          place may be worse. It may also become your favourite. An agent faces this choice on
          every move.
        </p>
        <p>
          Picking what looks best so far is <strong>exploiting</strong>. Trying something else to
          learn about it is <strong>exploring</strong>. The cleanest example is a row of slot
          machines, called a <KeyTerm id="multi-armed-bandit">multi-armed bandit</KeyTerm>.
        </p>
        <p>
          A simple rule mixes both. With a small chance, written ε (epsilon), pull a random
          machine. Otherwise pull the one with the best guess. This rule is called{' '}
          <KeyTerm id="epsilon-greedy">epsilon-greedy</KeyTerm>.
        </p>
        <BanditDemo />
        <p>
          With ε = 0 the agent often locks onto the first machine that pays, even a bad one. It
          never gets the data that would change its mind. With ε = 1 it learns every machine
          well but never uses what it learned.
        </p>
        <QuickCheck
          question="An agent with ε = 0 pulls machine A, wins, and keeps pulling A. A actually pays 35% and B pays 70%. Why does it not switch?"
          options={[
            {
              label: 'A’s guess stays above 0%, and untried B is still guessed at 0%.',
              correct: true,
              feedback:
                'Yes. Once A has paid, its share of wins can never fall back to 0. The agent never explores, so it never learns about B.',
            },
            {
              label: 'It knows A is the best machine.',
              feedback: 'It knows nothing about B at all. It only looks certain.',
            },
            {
              label: 'Slot machines remember what you pulled.',
              feedback: 'Each pull is independent. The problem is in the agent’s choice rule.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="q-learning" title="Q-learning: keeping a score for every move">
        <p>
          The maze is harder than the machines. A good move often pays nothing right away. It
          pays later, after many more moves. The agent needs to pass credit backward.
        </p>
        <Analogy>
          <p>
            Imagine sticky notes on every square of the maze, one for each direction. Each note
            says “if I go this way, I expect about this much reward”. At first every note says 0.
            Each time you walk, you correct the note you just used.
          </p>
        </Analogy>
        <p>
          Each note is a <KeyTerm id="q-value">Q-value</KeyTerm>, and the full set is the{' '}
          <KeyTerm id="q-table">Q-table</KeyTerm>. This method is{' '}
          <KeyTerm id="q-learning">Q-learning</KeyTerm>. After each move the agent does this:
        </p>
        <ol>
          <li>Look at the reward it just got.</li>
          <li>Look at the best note on the square it landed on.</li>
          <li>Add them to make a better estimate, the <em>target</em>.</li>
          <li>Move the old note part of the way toward the target.</li>
        </ol>
        <QLab variant="watch" />
        <p>
          Watch the first episodes. Only squares next to the goal or pit learn something big. Over
          more episodes, the good values spread backward, square by square, to the start. The
          rule that says which move to make in each state is the{' '}
          <KeyTerm id="policy">policy</KeyTerm>. The arrows draw it.
        </p>
        <MathReveal
          steps={[
            {
              tex: '\\text{target} = r + \\gamma \\max_{a\'} Q(s\', a\')',
              explain: (
                <>
                  <Tex>r</Tex> is the reward. <Tex>{"s'"}</Tex> is the new square. The{' '}
                  <Tex>\max</Tex> picks its best note. <Tex>{'\\gamma'}</Tex> (gamma) shrinks
                  later rewards. If the episode ended, the target is just <Tex>r</Tex>.
                </>
              ),
            },
            {
              tex: 'Q(s,a) \\leftarrow Q(s,a) + \\alpha\\,\\big(\\text{target} - Q(s,a)\\big)',
              explain: (
                <>
                  <Tex>s</Tex> is the old square and <Tex>a</Tex> the move. <Tex>{'\\alpha'}</Tex>{' '}
                  (alpha) is the learning rate: how much of the gap to close.
                </>
              ),
            },
            {
              tex: '\\text{into the goal: } 0 + 0.5\\,(10 - 0) = 5',
              explain: 'The first time the agent steps into the goal, with α = 0.5, that note goes from 0 to 5.',
            },
            {
              tex: '\\text{one square earlier: } 0 + 0.5\\,(-0.1 + 0.9 \\times 5 - 0) = 2.2',
              explain:
                'Next time it moves onto that square, the value 5 flows back. With γ = 0.9 the target is 4.4, so a note that was 0 becomes 2.2.',
            },
          ]}
        >
          <p>
            In words: new note = old note + a part of (reward + discounted best next note − old
            note). This is one form of the <KeyTerm id="bellman-equation">Bellman equation</KeyTerm>.
          </p>
        </MathReveal>
        <p>
          The shape is familiar from{' '}
          <LessonLink slug="gradient-descent">gradient descent</LessonLink>: measure how wrong you
          are, then take a small step to fix it, scaled by a learning rate.
        </p>
        <QuickCheck
          question="Early in training, the agent steps from the start to an ordinary square where every note is still 0. The note it used was also 0, α = 0.5. What is the new note?"
          options={[
            {
              label: '−0.05',
              correct: true,
              feedback: 'Yes. Target = −0.1 + γ × 0 = −0.1. Half of the gap from 0 to −0.1 is −0.05.',
            },
            {
              label: '5',
              feedback: 'That is the update for stepping into the goal. This move earned only −0.1.',
            },
            {
              label: '0, because nothing happened.',
              feedback: 'The move cost 0.1. That is information too.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="knobs" title="Three knobs">
        <p>Now change how the agent learns. Each slider answers one question.</p>
        <ul>
          <li>
            <strong>Learning rate α:</strong> how much should one result change my mind?
          </li>
          <li>
            <strong><KeyTerm id="discount-factor">Discount factor</KeyTerm> γ:</strong> how much
            is a reward later worth compared with a reward now?
          </li>
          <li>
            <strong>Exploration ε:</strong> how often do I try a random move?
          </li>
        </ul>
        <QLab variant="table" />
        <p>
          With γ = 0.9, the value of the best first move at the start settles near 4.26, not 9.3.
          The goal is 8 moves away, so its +10 is shrunk seven times by 0.9. With γ = 0.5 it
          settles near −0.12: the distant goal barely counts.
        </p>
        <Note>
          <p>
            You may notice that ε = 0 still solves this maze. Untried notes say 0, and tried
            moves usually drop below 0 because they cost battery. So untried moves look
            attractive. Do not count on this luck: the slot machines showed what happens without
            it.
          </p>
        </Note>
        <Note>
          <p>
            With ε = 1 the agent stumbles around and falls in the pit often. Its table still
            learns the right arrows. Q-learning estimates the value of the <em>best</em> next move,
            even while the agent does something else. This works here because the maze is tiny
            and random walking visits every square.
          </p>
        </Note>
        <QuickCheck
          question="You set γ = 0. What does the agent care about?"
          options={[
            {
              label: 'Only the reward of the very next move.',
              correct: true,
              feedback:
                'Yes. The target is just r. Squares far from the goal never learn that the goal exists.',
            },
            {
              label: 'Only the final reward at the goal.',
              feedback: 'The opposite. With γ = 0, anything after the next move counts for nothing.',
            },
            {
              label: 'Nothing. It stops learning.',
              feedback: 'It still learns each move’s immediate reward. Stopping would need α = 0.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="beyond" title="From a tiny maze to the real world">
        <p>
          Our table has 21 open squares (two of them end the episode) and 4 moves. A chess board
          or a robot’s camera image has far too many states to list. Then a{' '}
          <LessonLink slug="multilayer-perceptron">neural network</LessonLink> estimates the
          Q-values instead of a table. This is called deep reinforcement learning. It has been
          used to play Atari games and Go, and to control robots.
        </p>
        <Warning title="Agents chase the reward, not your intent">
          <p>
            If you reward a cleaning robot for picking up dirt, it could learn to spill dirt and
            pick it up again. Designing the reward is often the hardest part.
          </p>
        </Warning>
        <KeyIdea>
          <p>
            Act, get a reward, and nudge your estimate toward “reward now plus the best you expect
            next”. Keep exploring enough to find out what you do not know.
          </p>
        </KeyIdea>
        <Note>
          <p>
            This maze is simplified: a move always does what you chose, and the agent knows
            exactly which square it is on. Real environments can be random and only partly
            visible.
          </p>
        </Note>
      </LessonSection>
    </LessonLayout>
  )
}
