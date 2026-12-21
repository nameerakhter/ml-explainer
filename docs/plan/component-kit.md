# Component kit: how to build a lesson

Two folders, both shared:

- `@/components/lesson` — page structure and teaching parts.
- `@/components/viz` — charts, draggable points, sliders, playback.

`@/components/ml-explainer` still works with the same props. It now renders with this kit.
Use the kit for new work.

## 1. Page skeleton

```tsx
// src/routes/_app/gradient-descent/index.tsx
import { createFileRoute } from '@tanstack/react-router'

import { KeyTerm, LessonLayout, LessonSection } from '@/components/lesson'

export const Route = createFileRoute('/_app/gradient-descent/')({
  head: () => ({ meta: [{ title: 'Gradient descent — ML Explainer' }] }),
  component: GradientDescentPage,
})

function GradientDescentPage() {
  return (
    <LessonLayout
      slug="gradient-descent"
      recap={[
        'explain why a model steps against the slope',
        'pick a learning rate that is not too small and not too big',
      ]}
    >
      <LessonSection id="intro" title="Rolling downhill">
        <p>
          The <KeyTerm id="loss">loss</KeyTerm> is a landscape…
        </p>
      </LessonSection>
    </LessonLayout>
  )
}
```

- `LessonLayout` reads title, question, minutes, track and prerequisites from
  `src/lib/curriculum.ts`. Do not write your own hero, breadcrumb or footer.
- It marks the lesson "in progress", builds the table of contents, and adds the recap,
  "Mark lesson complete" and prev/next links.
- Props: `slug` (required), `recap?: ReactNode[]`, `intro?: ReactNode` (lead paragraph),
  `credits?: ReactNode` (small print at the end).
- Text inside a `LessonSection` gets a readable width (68ch). Figures and playgrounds use
  the full column. Use `<h3>` inside a section, or `<LessonSection level="h3">`.

## 2. Teaching components (`@/components/lesson`)

### `LessonSection`
```tsx
<LessonSection id="learning-rate" title="Step size matters">…</LessonSection>
```
`h2` sections (the default) appear in the table of contents. `id` is the URL hash.

### `Figure` — numbered, legend first
```tsx
<Figure
  title="Squaring punishes big misses"
  legend={[
    { label: 'Small miss', color: 'var(--viz-data)', shape: 'square' },
    { label: 'Big miss', color: 'var(--viz-error)', shape: 'square' },
  ]}
  caption="A miss of 8 costs 16× more than a miss of 2."
>
  <svg …/>
</Figure>
```
"Figure 1, 2, …" is automatic (CSS counters).

### `Playground` + `Readout` + `TryThis`
```tsx
const [rate, setRate] = useState(0.1)
const run = useMemo(() => descend(rate), [rate]) // pure function in src/lib/ml/
const final = run.losses[run.losses.length - 1]

<Playground
  title="Pick a learning rate"
  description="Move the slider and watch the ball."
  legend={[
    { label: 'Loss curve', color: 'var(--viz-error)', shape: 'line' },
    { label: 'Ball', color: 'var(--primary)' },
  ]}
  onReset={() => setRate(0.1)}
  readout={
    <Readout>
      After 20 steps the loss is <Value>{final.toFixed(3)}</Value>.{' '}
      {rate > 1 ? 'The steps are too big: the ball jumps out of the valley.' : 'The ball settles in the valley.'}
    </Readout>
  }
  controls={
    <ParamSlider
      label="Learning rate"
      value={rate}
      onChange={setRate}
      min={0.01}
      max={1.2}
      step={0.01}
      description="How big each step downhill is."
      valueText={(v) => `${v.toFixed(2)}, ${v > 1 ? 'too big' : 'fine'}`}
    />
  }
  footer={
    <>
      <TryThis done={final < 0.05}>Get the loss under 0.05.</TryThis>
      <TryThis done={!Number.isFinite(final) || final > 10}>Make the ball fly off.</TryThis>
    </>
  }
>
  <Plot label="Loss against weight" xDomain={[-3, 3]} yDomain={[0, 10]} xLabel="weight w" yLabel="loss">
    <PlotFunction fn={(w) => w * w} color="var(--viz-error)" />
  </Plot>
</Playground>
```
- Slots: `legend` → canvas (`children`) → `readout` → `controls` (2-column grid) → `footer`.
- `Readout` is a live region: write full sentences that say what the reader sees.
- `TryThis` takes `done: boolean`. Derive it from state; never store it.
- `Value` = inline mono number. `Stat` = metric tile (`<Stat label="MSE" value="0.012" />`).

### `QuickCheck`
```tsx
<QuickCheck
  question="The loss went up after a step. What is the most likely cause?"
  options={[
    { label: 'The learning rate is too big', correct: true, feedback: 'Yes. A huge step jumps over the valley.' },
    { label: 'The data is wrong', feedback: 'The data did not change between steps.' },
  ]}
/>
```
One per major section. Every wrong option explains why it is wrong.

### `MathReveal` and `Tex`
```tsx
<MathReveal
  steps={[
    { tex: 'w_{new} = w - \\eta \\cdot \\frac{dL}{dw}', explain: 'Step against the slope.' },
    { tex: '\\eta = 0.1', explain: 'η (eta) is the learning rate.' },
  ]}
>
  <p>In words: look at the slope, then take a small step the other way.</p>
</MathReveal>

<Tex>{'\\hat{y} = wx + b'}</Tex>          // inline
<Tex block>{'L = \\frac{1}{n}\\sum (y - \\hat{y})^2'}</Tex>
```

### `KeyTerm`
```tsx
<KeyTerm id="learning-rate" />            // shows the glossary term
<KeyTerm id="learning-rate">step size</KeyTerm>
```
`id` is typed from `src/lib/glossary.ts`. Add new terms there (alphabetical, 1–2 sentences).
Mouse: opens on hover. Keyboard: opens on focus, Esc closes, Enter pins it and moves focus inside. Touch: tap toggles.

### Callouts
```tsx
<Analogy title="A hiker in fog">…</Analogy>
<Note>This is a simplification: …</Note>
<Warning title="Common mistake">…</Warning>
<Example title="Gmail's spam filter">…</Example>
<KeyIdea title="A number, not a bucket">…</KeyIdea>
```

### `Scrolly` — step-by-step reveal
```tsx
<Scrolly>
  <ScrollyFigure>{(step) => <DescentChart highlightStep={step} />}</ScrollyFigure>
  <ScrollyStep><p>Start anywhere on the curve.</p></ScrollyStep>
  <ScrollyStep><p>Measure the slope.</p></ScrollyStep>
  <ScrollyStep><p>Step downhill.</p></ScrollyStep>
</Scrolly>
```
The figure pins (right on desktop, top on phones) and gets the active step index.
On phones the steps scroll under the figure; a step turns active 50–60% down the screen.
Use it for 3–6 steps. For free exploration use `Playground`.

### Others
- `Recap`, `LessonNav` — already in `LessonLayout`. Use them alone only on custom pages.
- `LessonLink slug="linear-regression"` — typed-safe-enough link to any lesson by slug.
- `useCurrentLesson()` — `{ lesson, track }` inside `LessonLayout`.

## 3. Visual components (`@/components/viz`)

### `Plot`
```tsx
<Plot
  label="House price against size"   // accessible name, required
  xDomain={[0, 3000]}
  yDomain={[0, 600]}
  xLabel="Size (sq ft)"
  yLabel="Price ($k)"
  yTickFormat={(v) => `$${v}k`}
>
  {({ x, y }) => <line x1={x(0)} y1={y(100)} x2={x(3000)} y2={y(550)} stroke="var(--viz-model)" />}
</Plot>
```
- Measures its own width, so text stays 11–12px on phones. Height = width ÷ `aspectRatio`
  (default 1.6), clamped by `minHeight`/`maxHeight`.
- Children draw in data units: use the render function or `usePlot()` → `{ x, y, clipPath, … }`.
- `grid` and `axes` default to `true`.

### `PlotFunction`, `DataPoint`
```tsx
<PlotFunction fn={(v) => w * v + b} color="var(--viz-model)" />
<PlotFunction fn={sigmoid} dashed />
{points.map((p, i) => (
  <DataPoint key={i} x={p.x} y={p.y} color={p.label ? 'var(--viz-class-b)' : 'var(--viz-class-a)'}
    shape={p.label ? 'triangle' : 'circle'} />
))}
```
Never use color alone for classes: class A = circle, B = triangle, C = square.

### `DraggablePoint`
```tsx
<DraggablePoint
  label="House 3"
  x={p.x}
  y={p.y}
  onChange={(next) => movePoint(3, next)}
  valueText={(pt) => `size ${pt.x.toFixed(0)} sq ft, price $${pt.y.toFixed(0)}k`}
/>
<DraggablePoint label="Ball" x={w} y={loss(w)} axis="x"
  constrain={(pt) => ({ x: pt.x, y: loss(pt.x) })} onChange={(pt) => setW(pt.x)} />
```
Mouse, touch, pen and keyboard (arrows; Shift = 10×). Big invisible hit area.

### `ParamSlider`
See the Playground example. Always give `description` and, when the number means
something, a `valueText` in words.

Use `ParamSlider`, not the raw `Slider`. If you must use `Slider`, name it with
`aria-labelledby` (or `aria-label`) and set `aria-valuetext` or `getAriaValueText`.
These go to the thumb, the focusable element. `<Label htmlFor>` cannot name a slider.

### `StepControls` + `useStepLoop`
```tsx
const [state, setState] = useState(initial)
const [speed, setSpeed] = useState(1)
const { playing, setPlaying } = useStepLoop({
  speed,
  onTick: () => {
    const next = step(state)
    setState(next)
    return !next.converged // return false to stop
  },
})

<StepControls
  playing={playing}
  onPlayingChange={setPlaying}
  onStep={() => setState(step(state))}
  onReset={() => { setPlaying(false); setState(initial) }}
  step={state.iteration}
  speed={speed}
  onSpeedChange={setSpeed}
  finished={state.converged}
/>
```
Nothing animates until the reader presses Play.

### `LossChart`
```tsx
<LossChart values={state.history} maxSteps={50} label="Loss (MSE)" />
```

### `Heatmap2D`
```tsx
<Plot label="Decision regions" xDomain={[-3, 3]} yDomain={[-3, 3]}>
  <Heatmap2D fn={(a, b) => predictProbability(a, b)} contours={[0.5]} />
  {/* points on top */}
</Plot>

<Heatmap2D fn={(w, b) => mse(data, w, b)} fill={surfaceFill([0, 2])} contours={[0.1, 0.3, 0.6, 1]} />
```

### `Legend`
`<Legend items={[{ label: 'Model', color: 'var(--viz-model)', shape: 'line' }]} />`
Shapes: `circle`, `square`, `triangle`, `diamond`, `cross`, `line`, `dashed`, `area`, `ring`.
Usually you pass `legend` to `Figure` or `Playground` instead.

## 4. Colors and type

Use tokens, never raw colors.

| Token | Use for |
| --- | --- |
| `--viz-data` | plain data points |
| `--viz-model` | the model: fitted line, sigmoid, boundary |
| `--viz-error` | residuals, loss curves, mistakes |
| `--viz-gradient` | gradient arrows, update steps |
| `--viz-class-a` / `-b` / `-c` | classes (pair with marker shapes) |
| `--viz-highlight` | margins, support vectors, "look here" |
| `--viz-grid`, `--viz-axis` | chart scaffolding |
| `--primary` | interactive handles, links, focus |

In SVG: `fill="var(--viz-model)"`. In classes: `text-viz-model`, `bg-viz-class-a/20`.
Old `--ml-*` names still work (aliases).

Fonts: `font-display` (Fraunces) for headings, default Geist for text, `tabular` class
(Geist Mono, tabular digits) for every live number.

## 5. Rules

- State lives in the page; widgets get values + `onChange`. Derive everything else.
- No `useEffect` in lesson code. Timers: `useStepLoop`. Sizing: `Plot` already does it.
- Every widget: legend before it, `Readout` after it, 1–3 `TryThis` goals.
- Keyboard: every control must work without a mouse. The kit parts already do.
- Motion: only on Play or drag. The global CSS respects `prefers-reduced-motion`;
  `useReducedMotion()` from `@/hooks/use-reduced-motion` is there for custom animation.
- Progress: `@/lib/progress` (`useLessonProgress(slug)`, `markLessonComplete(slug)`) if you need it.
