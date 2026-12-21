# UI redesign plan

Goal: a beginner opens the site, clicks "Start here", and reads, plays and learns their way from
"what is machine learning?" to neural networks. The UI must feel like an interactive book, not an
admin dashboard.

References studied: nn-visual.com (question-framed cards, numbered stepper, legend before the
visual, a live panel that narrates the current state in words) and Polo Club's Transformer
Explainer (one running example per page, analogy → formula → real numbers, an explicit list of
what each control does, live widget first, prose second).

## 1. What is wrong today

- The shell is a shadcn dashboard (floating icon sidebar + search header). It reads as an app, not a course.
- No learning path: three unrelated cards on the home page, no order, no prerequisites, no progress.
- Long single-column articles; interactive panels scroll away from the text that explains them.
- No checks for understanding, no "try this" goals, no recap, no next/prev lesson.
- Generic zinc palette, one font. No visual identity.

## 2. Design direction: "the lab notebook"

| Element | Decision |
| --- | --- |
| Mood | Calm, warm, editorial. Paper-like in light mode, deep ink in dark mode. Visuals are the color. |
| Display font | `Fraunces Variable` (serif, for lesson titles and section headings) via `@fontsource-variable/fraunces` |
| UI / body font | `Geist Variable` (already installed) |
| Numbers / code | `Geist Mono Variable` via `@fontsource-variable/geist-mono`. Every live readout uses tabular mono digits. |
| Neutrals | Warm off-white `oklch(0.985 0.006 85)` background, ink `oklch(0.2 0.02 265)` text. Dark: `oklch(0.17 0.015 265)` / `oklch(0.93 0.01 85)`. |
| Brand accent | One accent (indigo-violet, `oklch(0.55 0.2 275)`) for links, focus, progress. |
| Viz palette | Semantic tokens, not raw colors: `--viz-data`, `--viz-model`, `--viz-error`, `--viz-gradient`, `--viz-class-a`, `--viz-class-b`, `--viz-class-c`, `--viz-highlight`, `--viz-grid`, `--viz-axis`. Keep the old `--ml-*` tokens as aliases so existing pages keep working. Every pair must pass contrast in both themes. |
| Shape | Radius 0.75rem on cards, 999px on pills. Hairline borders, almost no shadows. |
| Motion | Short (150–250 ms) ease-out. Respect `prefers-reduced-motion`. Animations in widgets have play/pause. |
| Theme | Light / dark / system, kept. |

## 3. Information architecture

```
/                      Home: hero + learning path map
/<lesson-slug>         Lesson page (flat slugs, unchanged for the 3 existing pages)
/glossary              Every key term, linked from lessons (phase 2)
```

All tracks and lessons come from one typed registry: `src/lib/curriculum.ts`. The nav, home
page, ⌘K search, prev/next links and progress all read from it. No hard-coded nav links.

## 4. Shell

- **Top bar** (sticky, 56px): logo + name, "Lessons" menu (opens the curriculum sheet), ⌘K search,
  theme toggle. On lesson pages it also shows the track name and a thin reading-progress bar along
  its bottom edge.
- **No permanent app sidebar.** The curriculum lives in a sheet/drawer (left side) that shows every
  track and lesson with status dots (done / in progress / not started / coming soon).
- **Footer**: about, GitHub link, "built for beginners" note.

## 5. Home page

1. Hero: one-line promise ("Learn machine learning by playing with it"), a "Start here" button
   that goes to the first lesson (or "Continue: <lesson>" when progress exists), and a small live
   widget: a ball rolling down a loss curve that the visitor can drag (gradient descent teaser).
2. Learning path map: tracks shown as a vertical route; each lesson is a node with title,
   a question-framed subtitle ("How does a model know it is wrong?"), minutes, status. Planned
   lessons show as "coming soon" and are not clickable.
3. "How lessons work" strip: Read → Play → Check (three steps, nn-visual style).

## 6. Lesson page anatomy

```
┌ top bar ───────────────────────────────────────────────────────────┐
│ LessonHero: track eyebrow · title (serif) · question subtitle ·    │
│ minutes · prerequisites as chips                                   │
├──────────┬──────────────────────────────┬──────────────────────────┤
│ TOC rail │ prose column (max 65ch)      │ sticky figure / playground│
│ with     │ Scrolly steps                │ (changes with the active  │
│ section  │ TryThis · QuickCheck ·       │  step; inline on mobile)  │
│ progress │ MathReveal · KeyTerm         │                           │
├──────────┴──────────────────────────────┴──────────────────────────┤
│ Recap ("you can now…") · LessonNav (prev / next lesson)             │
└─────────────────────────────────────────────────────────────────────┘
```

- Desktop ≥1280px: three columns above. 1024–1279px: TOC collapses to a top dropdown.
  <1024px: single column, figures inline, controls stay thumb-sized.
- Not every section needs scrollytelling. Use `Scrolly` for step-by-step reveals; use a full-width
  `Playground` for free exploration.

## 7. Component kit (new)

Location: `src/components/lesson/` (page structure and pedagogy) and `src/components/viz/`
(drawing and controls). Both are shared, so they follow `.agents/skills/frontend` rules.

### `src/components/lesson/`
| Component | Purpose |
| --- | --- |
| `LessonLayout` | Takes `slug`, reads registry meta, renders hero, TOC rail, children, recap, prev/next. Marks the lesson "in progress" on visit. |
| `LessonSection` | `id`, `title`. Registers itself with the TOC. |
| `Scrolly`, `ScrollyStep`, `ScrollyFigure` | Prose steps on the left; the figure on the right gets the active step index (IntersectionObserver). |
| `Figure` | Numbered figure with caption and an optional legend placed **before** the visual. |
| `Playground` | Widget frame: controls slot, canvas slot, `Readout` slot, reset button. |
| `Readout` | Live sentence(s) that narrate the widget state in words ("Your line misses by 12 on average"). |
| `TryThis` | A goal for the widget ("Get the loss under 0.05"). Takes a `done` boolean, shows a check when met. |
| `QuickCheck` | One multiple-choice question with per-answer feedback. Not graded, no score. |
| `MathReveal` | Shows the idea in plain words first; "Show the math" expands step-by-step KaTeX. |
| `KeyTerm` | Inline term with a hover/tap definition from `src/lib/glossary.ts`. |
| `Analogy`, `Note`, `Warning` | Callouts (replace `ExplainerCallout` variants via composition). |
| `Recap` | "You can now…" checklist + "Mark complete" button. |
| `LessonNav` | Prev / next lesson cards from the registry. |

### `src/components/viz/`
| Component | Purpose |
| --- | --- |
| `Plot` | Responsive SVG with d3 scales, grid, axes, labels, theme tokens. Children draw inside. |
| `DraggablePoint` | Keyboard- and pointer-draggable point. |
| `ParamSlider` | Label + mono value + slider (wraps shadcn `Slider`). |
| `StepControls` | Play / pause / step / reset + speed, for any iterative algorithm. |
| `LossChart` | Small live line chart of loss vs step. |
| `Heatmap2D` | Decision-region / contour background for 2D classifiers and loss surfaces. |

Progress: `src/lib/progress.ts`, localStorage via `@uidotdev/usehooks`, wrapped so it never throws.

## 8. Backward compatibility (important for parallel work)

`@/components/ml-explainer` keeps its exports and props (`ExplainerArticle`, `ExplainerSection`,
`ExplainerCallout`, `InteractivePanel`, `MathFormula`, `HyperparameterNotes`, `ExplainerDiagram`,
`ExplainerHero`). Internally they are restyled or re-implemented on top of the new kit, so lesson
pages built against them get the new look automatically. The three existing pages are moved to
`LessonLayout`; their text stays unchanged.

## 9. Accessibility and quality bar

- Every widget usable by keyboard; sliders have labels and `aria-valuetext` in words.
- Color is never the only signal (shapes/patterns for classes).
- Works at 360px wide with no horizontal scroll.
- Lighthouse a11y ≥ 95. `bun run typecheck` and `bun run lint` clean.
- Route-level code splitting stays (TanStack Router file routes).

## 10. Delivery order (UI foundation thread)

1. Tokens, fonts, base typography (`globals.css`).
2. `src/lib/curriculum.ts` wiring: shell, curriculum sheet, ⌘K, home page.
3. `src/components/viz/*` and `src/components/lesson/*`.
4. Re-implement `@/components/ml-explainer` on top of the kit (same API).
5. Move the 3 existing lessons to `LessonLayout` (content unchanged).
6. Progress tracking, glossary page.
