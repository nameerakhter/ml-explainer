# Landing page and visual redesign: research

Written 2026-12-23 from `origin/main` at `c0a52a8`. This file is the only input for the implementation threads.
It holds three complete, separate directions. Do not mix tokens or motifs from two directions.

**Recommendation: build Direction A (Stamp Album) first.** It uses the owner's "3D stamps" idea directly, gives
progress a visible reward, needs the least JavaScript, and stays calm on lesson pages. B is the most cinematic. C is the most playful.

## 1. Current design and its limits

1. The look is "lab notebook": warm off-white `oklch(0.985 0.006 85)`, indigo-violet primary, Fraunces serif headings, Geist body.
2. The landing page is a text hero plus one flat SVG widget, a three-card strip, then a long list of 41 lessons in 7 tracks. No image or object is memorable.
3. All surfaces look alike: hairline border, `rounded-xl`, almost no depth. The seven tracks have no identity of their own.
4. The shell is correct and accessible, but generic: 56 px translucent top bar, plain left drawer, three-column footer.
5. Motion exists only inside widgets. All 41 lessons are live, so "ready now" and "coming soon" copy on the landing page is out of date.

### What must stay compatible

| Area                       | Contract                                                                                                                                                                                                                                                         |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tokens                     | Keep every name in `src/styles/globals.css`, including the `--ml-*` aliases and all `@theme inline` mappings. Change values. Add names only.                                                                                                                     |
| Viz colors                 | **Keep the hues.** Lesson text names them: "the green line" (`models-as-functions`, `what-is-ml`), "blue dots" (`polynomial-regression`), "orange triangles / blue circles" (`perceptron`), "red curve" (`log-loss-explorer`). A new hue makes the lesson wrong. |
| `--top-bar-height`         | Used by the shell, `lesson-body.tsx`, `scrolly.tsx`, the landing page and scroll padding. Keep the name. Keep the value at 3.5rem unless all sticky offsets are re-tested.                                                                                       |
| `@/components/lesson`      | Keep all exports and props in `index.ts`. Restyle class names only.                                                                                                                                                                                              |
| `Button`, `buttonVariants` | Keep all variant and size names. Playgrounds use them.                                                                                                                                                                                                           |
| `Logo`                     | Keep it as an SVG that uses `currentColor`.                                                                                                                                                                                                                      |
| Utilities                  | Keep `tabular`, `lesson-flow`, `figure-counter-reset`, `figure-counted`, `figure-number`.                                                                                                                                                                        |
| Shell behavior             | Keep skip link, ⌘K, `CurriculumSheet` props, `aria-current`, reading progress, theme menu.                                                                                                                                                                       |
| Landing behavior           | Keep the Start / Continue / Review button logic, the `#path` anchor, `useProgress`, and `LessonLink`.                                                                                                                                                            |
| Data                       | Read tracks and lessons from `CURRICULUM`. Do not hard-code counts or titles.                                                                                                                                                                                    |
| Theme                      | Class on `<html>`, key `vite-ui-theme`, default `light`. The pre-paint script in `index.html` must stay.                                                                                                                                                         |

Libraries already present: Tailwind 4.3.1, tw-animate-css 1.4.0, lucide-react 1.18.0, radix-ui 1.6.0, d3 7.9.0, class-variance-authority 0.7.1. No animation or 3D library exists. `useReducedMotion` exists in `src/hooks/`.

## 2. References

How these were read: page HTML with `curl`, and one desktop screenshot in headless Chrome where marked **(seen)**.
Motion was not watched, so notes on motion come from the page's own description or from what the still frame shows.

Blocked: `land-book.com` and `landing.love` returned a Cloudflare 403. `godly.website` now redirects to `recent.design`; its index loaded, but gave no usable site detail.

| #   | Reference                                                                                                                                                                            | Steal                                                                                                                                       | Avoid                                                                |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| 1   | [Gumroad](https://gumroad.com/) **(seen)**                                                                                                                                           | Large thick 3D coins around a short centered headline. One object, repeated at different angles, makes the brand.                           | Objects cut off by the screen edge near text. Pure black hero.       |
| 2   | [Brilliant](https://brilliant.org/) **(seen)**                                                                                                                                       | A row of real lesson cards tilted in perspective under the hero. The product itself is the art.                                             | Pale gray subtitle. Cookie card over the art.                        |
| 3   | [Duolingo](https://www.duolingo.com/) **(seen)**                                                                                                                                     | Two clear buttons with a solid bottom edge, one object cluster, very little text.                                                           | Mascots. They need an illustrator and a brand voice we do not have.  |
| 4   | [PostHog](https://posthog.com/) **(seen)**                                                                                                                                           | Personality in small details; highlighter marks behind key words; buttons with a visible edge.                                              | Desktop-window navigation. It is too dense for beginners.            |
| 5   | [Anime.js](https://animejs.com/) **(seen)**, listed on [dark.design](https://www.dark.design/site/anime-js-1797860602211)                                                            | One large technical object beside a short left-aligned headline; dark ground, few bright lines.                                             | A machine with no clear meaning. Our object must explain an ML idea. |
| 6   | [dark.design gallery](https://www.dark.design/)                                                                                                                                      | Its Education, Software and AI filters are a good check for the dark theme.                                                                 | Dark-only thinking. Our default theme is light.                      |
| 7   | [ARTIS on Awwwards](https://www.awwwards.com/sites/artis-from-the-milky-way-to-a-microbe), [live](https://artis.onform.studio/) **(intro seen)**                                     | A tour from large to small, in five worlds. Our tracks can feel like places on one trip. Tagged Culture & Education, WebGL, GSAP, Three.js. | An intro screen before content. Audio.                               |
| 8   | [The Illusion of Separateness on Awwwards](https://www.awwwards.com/sites/the-illusion-of-separateness), [live](https://the-illusion-of-separateness.netlify.app/) **(loader seen)** | One line that continues through every scene. Use one path that joins the seven tracks.                                                      | The loading screen. Our first paint must be the headline.            |
| 9   | [Crusoe: AI Tokenomics Decoded on Awwwards](https://www.awwwards.com/sites/crusoe-ai-tokenomics-decoded)                                                                             | A hard AI topic told as one physical metaphor (an ocean descent) with hotspots.                                                             | Infinite scroll.                                                     |
| 10  | [Monument, Awwwards Site of the Day](https://www.awwwards.com/sites/monument)                                                                                                        | A two-color identity (`#F85E34` on `#760000`) is enough to be bold.                                                                         | That pair for text: its contrast is too low for reading.             |
| 11  | [Placing Stickers, 200% on Awwwards](https://www.awwwards.com/inspiration/placing-stickers-interaction-200-studio) **(seen)**                                                        | Stickers as a small hidden reward.                                                                                                          | Letting stickers cover text or links.                                |
| 12  | [MicrobeXplorer lab on Awwwards](https://www.awwwards.com/inspiration/visit-the-lab-microbexplorer)                                                                                  | Science learning built from 3D, a section slider and a quiz. Interaction serves the lesson.                                                 | A separate 3D "lab" that hides the course list.                      |
| 13  | [Refero: Gumroad style](https://styles.refero.design/style/d67e1407-6d16-47e8-89cf-22f5c5f2dd88)                                                                                     | Flat paper surfaces with one strong object; bright colors only as small marks.                                                              | Its 192 px type. It breaks at 360 px.                                |
| 14  | [Refero: Duolingo style](https://styles.refero.design/style/95b472c5-fc07-46a8-a11f-c5432e290fcd)                                                                                    | Thick colored borders and a bottom edge that make controls feel pressable.                                                                  | Bright green `#58CC02` with white text. It fails AA.                 |
| 15  | [Refero: teenage engineering style](https://styles.refero.design/style/aecf9dda-5cba-4dc7-9e73-59b65d895cdf)                                                                         | "The product is the only rich object on the page." Give each screen one hero object.                                                        | Weight-100 text.                                                     |

### Ideas rejected

- Scroll hijacking and smooth-scroll libraries. They break keyboard scrolling, find-in-page and trackpads.
- Loading screens, custom cursors, sound, and text that is unreadable until it animates.
- Glass blur on lesson surfaces. Contrast becomes unpredictable and scrolling is slower.
- 3D or looping motion on lesson pages. The playground is the only moving thing there.
- `@react-three/fiber`. It measured 248 kB gzip with its three.js dependency, which is over the limit.

## 3. Rules shared by all directions

- **New tokens.** Each direction adds `--brand-2`, `--brand-3`, `--brand-4`. Map them as `--color-brand-2: var(--brand-2)` and so on in `@theme inline`. They are for decoration and large shapes, not for body text.
- **Unchanged tokens.** Keep `--viz-*` except `--viz-grid`, all `--ml-*`, `--chart-1/2/3/5`, and the `--sidebar-*` aliases. Set `--chart-4: var(--primary)`.
- **Hero widget.** Keep `GradientDescentTeaser`. It is a working playground and proves the promise. Restyle only its outer frame. Do not change its logic.
- **3D objects are decoration.** Set `aria-hidden="true"` and `pointer-events: none` on them. The link or button around them carries the name.
- **CSS 3D trap.** `filter`, `mask`, `opacity` below 1, `overflow: hidden` and `clip-path` flatten `transform-style: preserve-3d`. Put them on leaf layers, never on the 3D parent.
- **Copy.** Replace "ready now" and "coming soon" text on the landing page with counts from `CURRICULUM`. Keep the status rendering for a future planned lesson.
- **Section order.** Hero → how a lesson works → learning path → closing call to action → footer.

---

## 4. Direction A: Stamp Album

**Mood:** a well-made postage collection; warm, tactile, and quietly proud of your progress.

Each track is a country. Each has its own stamp. Finish all its lessons and the stamp gets a postmark.

### Tokens

```css
:root {
  --background: #f1f5ec;
  --paper: #e4ecdd;
  --foreground: #14281f;
  --card: #fbfdf8;
  --popover: #fbfdf8;
  --primary: #b8321a;
  --primary-foreground: #fff9f5;
  --secondary: #dce7d5;
  --muted: #e4ecdd;
  --muted-foreground: #4a5f54;
  --accent: #fbddd2;
  --accent-foreground: #7a1e0e;
  --destructive: #b3123b;
  --success: #1b6b42;
  --border: #c6d3bf;
  --input: #7f9184;
  --ring: #b8321a;
  --card-foreground: #14281f;
  --popover-foreground: #14281f;
  --secondary-foreground: #14281f;
  --viz-grid: #c6d3bf;
  --chart-4: var(--primary);
  --brand-2: #f4b72f;
  --brand-3: #1d5fa8;
  --brand-4: #2e7d4f;
}

.dark {
  --background: #0e1d17;
  --paper: #14271f;
  --foreground: #eaf2e4;
  --card: #172c23;
  --popover: #1c342a;
  --primary: #ff9478;
  --primary-foreground: #2a0b04;
  --secondary: #203a2f;
  --muted: #1c342a;
  --muted-foreground: #a6baad;
  --accent: #4a251b;
  --accent-foreground: #ffd0c2;
  --destructive: #ff8fa3;
  --success: #6fd79c;
  --border: #2c4a3d;
  --input: #64806f;
  --ring: #ff9478;
  --card-foreground: #eaf2e4;
  --popover-foreground: #eaf2e4;
  --secondary-foreground: #eaf2e4;
  --viz-grid: #2c4a3d;
  --chart-4: var(--primary);
  --brand-2: #f6c552;
  --brand-3: #7db4f2;
  --brand-4: #7ccb97;
}
```

`--radius: 0.5rem`. Paper corners are nearly square. Pills stay round.

### Type

| Role                                         | Font                                                    | Package                                          | Latin file |
| -------------------------------------------- | ------------------------------------------------------- | ------------------------------------------------ | ---------- |
| Display (`--font-display`, `--font-heading`) | Bricolage Grotesque Variable, 700–800, tracking -0.03em | `@fontsource-variable/bricolage-grotesque` 5.3.1 | 41 kB      |
| Body (`--font-sans`)                         | Instrument Sans Variable, 400–600                       | `@fontsource-variable/instrument-sans` 5.3.1     | 30 kB      |
| Numbers (`--font-mono`)                      | Geist Mono Variable (keep)                              | already installed                                | 23 kB      |

Family names: `'Bricolage Grotesque Variable'`, `'Instrument Sans Variable'`. Bricolage has no italic. Replace the hero `<em>` slant with a color and an underline stroke; add `not-italic`.

### Landing page

1. **Hero.** Left: eyebrow, H1 `clamp(2.5rem, 7vw, 5.5rem)` at line-height 0.98, one paragraph, two buttons, the count line. Right: a fan of three 3D stamps (tracks 1, 5, 7) behind the top edge of the widget card. The stamps use the empty space; they never cover the widget. A thin wavy postmark line runs behind the H1.
2. **How a lesson works.** One wide "letter" with an airmail edge (repeating diagonal bars in `--primary`, `--card`, `--brand-3`). Three columns: Read, Play, Check. No separate cards. Vertical dividers from `md`.
3. **Learning path as an album.** Each track is one album page: a large stamp at the left (sticky from `md`), and the lesson list at the right. Keep the list as real links. A dashed route line joins the stamps from one track to the next. Lesson rows keep title, question, minutes and status.
4. **Track stamp card.** The stamp shows the motif, the track number as the "value", and a short label. Under it: `done/total`. When all are done, a round postmark is stamped over one corner with the text "COMPLETED".
5. **Closing.** A dark green band (`bg-foreground text-background`) with one line, the main button, and one stamp.
6. **Footer.** Looks like the back of an envelope: airmail edge on top, the same three groups of links, logo as a small stamp. Keep all existing links.

| Track id          | Stamp ground | SVG motif                                      |
| ----------------- | ------------ | ---------------------------------------------- |
| `start-here`      | `--primary`  | Ball on a loss curve (reuse the logo geometry) |
| `supervised`      | `--brand-3`  | Dots with a line through them                  |
| `generalization`  | `--brand-4`  | A target with one hit outside the center       |
| `unsupervised`    | `--brand-2`  | Three dot groups with rings                    |
| `neural-networks` | `--primary`  | Three layers of linked nodes                   |
| `deep-learning`   | `--brand-3`  | A small image grid that shrinks to one cell    |
| `beyond`          | `--brand-4`  | Noise dots that become a star                  |

Motif lines are `#FBFDF8` in both themes on the light-theme grounds. On `--brand-2` use `#14281F`. Print does not change color, so stamps keep the **light** ground values in dark mode. Define `--stamp-1: #b8321a`, `--stamp-2: #f4b72f`, `--stamp-3: #1d5fa8`, `--stamp-4: #2e7d4f` in `:root` only, and use them in place of `--primary` and `--brand-2/3/4` for the grounds above. In dark mode only the paper border changes, to `#EAF2E4`.

### 3D technique: CSS 3D and SVG, no canvas

This was rendered in Chrome and works. The mask is on the faces, not on the 3D parent.

```css
.stamp-scene {
  perspective: 900px;
}
.stamp {
  position: relative;
  aspect-ratio: 4 / 5;
  transform-style: preserve-3d;
  transform: rotateX(var(--tilt-x, 12deg)) rotateY(var(--tilt-y, -24deg))
    rotateZ(-4deg);
}
.stamp-face {
  --r: 5px;
  --pitch: calc(var(--r) * 3.2);
  position: absolute;
  inset: 0;
  background: #fbfdf8;
  mask:
    radial-gradient(
        circle at center,
        #0000 var(--r),
        #000 calc(var(--r) + 0.5px)
      )
      calc(var(--pitch) / -2) calc(var(--pitch) / -2) / var(--pitch)
      var(--pitch),
    linear-gradient(#000 0 0) center / calc(100% - var(--pitch))
      calc(100% - var(--pitch)) no-repeat;
}
.stamp-edge {
  background: var(--border);
  transform: translateZ(-5px);
}
.stamp-shadow {
  position: absolute;
  inset: 8px;
  background: rgb(20 40 31 / 0.33);
  filter: blur(14px);
  transform: translateZ(-40px) translate(14px, 22px);
}
.stamp-motif {
  position: absolute;
  inset: 18%;
  transform: translateZ(34px);
}
```

DOM order: shadow, edge, face (contains the colored art at `inset: 20px`), motif SVG. Make width and height multiples of `--pitch` (16 px), for example 224 × 288 px, or the holes are cut at one side. In that case set both sizes and drop `aspect-ratio`.

Motion:

- **Load:** three stamps drop in once. From `translateY(-40px) rotateZ(8deg)` to rest, 600 ms, 80 ms apart, `--ease-out-soft`.
- **Pointer:** on `(hover: hover) and (pointer: fine)`, `pointermove` sets `--tilt-x` and `--tilt-y` within ±10° of rest. The motif at `translateZ(34px)` gives the parallax.
- **Complete:** the postmark scales from 1.6 to 1 and rotates to -12°, 280 ms, one time.
- **Scroll:** the route line draws with `stroke-dashoffset`, by CSS `animation-timeline: view()` inside `@supports`. Without support, the line is simply drawn.

### Shell

- **Top bar:** solid `--background`, no blur, 1 px bottom border. The current track's stamp color shows as a 10 px square before the breadcrumb. Reading progress is a row of perforation dots that fill with `--primary`.
- **Lessons drawer:** album cover header in `bg-foreground text-background`, then track rows with a flat 32 × 40 px stamp. The current lesson has a 3 px left bar and `bg-accent`.
- **Search and theme:** same controls, card surface, square-ish corners.

### Lesson pages

- Background and body colors come from tokens. H2 is Bricolage 700. H1 is Bricolage 800.
- `LessonHero`: one flat stamp of the track at the top right from `lg` (120 px wide, no tilt, no motion). Hidden below `lg`.
- Callouts: card surface, 1 px border, and a small colored tab with the icon at the top left. Replace the thick left bar. Keep labels, icons and tones.
- `Recap`: postmark mark appears on completion.

### Reduced motion

Stamps are at rest and tilted (a static 3D pose is fine). No drop, no pointer tilt, no line drawing. The postmark appears with no scale.

### Risks

- It can look like craft kitsch. Limit: one stamp style, no torn paper, no fake texture, no handwriting font.
- Seven motifs need equal quality. Draw all on one 140 × 180 grid with a 10 px stroke.
- Seven masked 3D stamps can cost paint time on old phones. Below `md`, render the track stamps flat.

---

## 5. Direction B: Night Survey

**Mood:** a mountain survey at night; focused, precise, and a little awe-inspiring.

Learning is descent. The page is a loss landscape, and the visitor follows a glowing ball down to the lowest valley.

### Tokens

```css
:root {
  --background: #eff3fa;
  --paper: #e2e9f5;
  --foreground: #0d1733;
  --card: #fafcff;
  --popover: #fafcff;
  --primary: #1f45d0;
  --primary-foreground: #f7faff;
  --secondary: #d6e0f2;
  --muted: #e2e9f5;
  --muted-foreground: #46547a;
  --accent: #d3dfff;
  --accent-foreground: #14309a;
  --destructive: #b4233c;
  --success: #13694f;
  --border: #c3cfe6;
  --input: #7888ac;
  --ring: #1f45d0;
  --card-foreground: #0d1733;
  --popover-foreground: #0d1733;
  --secondary-foreground: #0d1733;
  --viz-grid: #c3cfe6;
  --chart-4: var(--primary);
  --brand-2: #ffc928;
  --brand-3: #e2473b;
  --brand-4: #0e8c7a;
}

.dark {
  --background: #080d1f;
  --paper: #0d1430;
  --foreground: #e8eefc;
  --card: #111a3a;
  --popover: #162147;
  --primary: #8fb2ff;
  --primary-foreground: #07102e;
  --secondary: #1b2750;
  --muted: #162147;
  --muted-foreground: #a3b1d6;
  --accent: #1d2f6b;
  --accent-foreground: #cedcff;
  --destructive: #ff8e9b;
  --success: #66ddb1;
  --border: #263463;
  --input: #6275ad;
  --ring: #8fb2ff;
  --card-foreground: #e8eefc;
  --popover-foreground: #e8eefc;
  --secondary-foreground: #e8eefc;
  --viz-grid: #263463;
  --chart-4: var(--primary);
  --brand-2: #ffd54a;
  --brand-3: #ff7a6b;
  --brand-4: #4fd8c0;
}
```

`--radius: 0.625rem`. The light theme is the same map by day: pale blue paper, cobalt ink. The default theme stays light.

### Type

| Role    | Font                                     | Package                                     | Latin file |
| ------- | ---------------------------------------- | ------------------------------------------- | ---------- |
| Display | Sora Variable, 600–700, tracking -0.04em | `@fontsource-variable/sora` 5.3.1           | 34 kB      |
| Body    | Hanken Grotesk Variable, 400–600         | `@fontsource-variable/hanken-grotesk` 5.3.1 | 35 kB      |
| Numbers | JetBrains Mono Variable, 400–600         | `@fontsource-variable/jetbrains-mono` 5.3.1 | 40 kB      |

Family names: `'Sora Variable'`, `'Hanken Grotesk Variable'`, `'JetBrains Mono Variable'`. Sora is wide: keep the H1 at or below 2.25rem at 360 px.

### Landing page

1. **Hero.** Full-width terrain at the right and bottom, at least 640 px tall from `lg`. H1 `clamp(2.25rem, 5.6vw, 4.75rem)` at the left on plain background, max 11 words. The terrain fades out behind the text with a background gradient. In both themes the hero uses the theme's own `--background`.
2. **Try it.** The existing widget sits directly under the hero as "the same idea in 2D". It overlaps the terrain edge by 48 px from `lg`; no overlap on phones.
3. **How a lesson works.** Three columns on one elevation line: Read is high, Play is on the slope, Check is at the bottom. One SVG curve with three markers. Stacked list on phones.
4. **Learning path as a descent.** A vertical contour line runs through all seven tracks. Each track is a wide row: a contour-map tile at the left, title and lessons at the right. Lessons are links in two columns from `lg`. The marker for the next lesson to do glows in `--brand-2`.
5. **Track tile.** 280 × 200 px SVG: 6–8 contour rings with one marker. Shape differs by track: one bowl, a ridge that divides, two valleys, three basins, stacked terraces, a repeating grid, scattered peaks. Progress fills rings from outside to inside.
6. **Closing and footer.** The contour line ends at a flag with the main button. The footer has a faint contour pattern at the top edge, the same links, and the logo. No motion.

### 3D technique: Canvas 2D projection, no library

A 36 × 36 height field, projected by hand and painted back to front. It rendered correctly in Chrome and took 2.3 ms of JavaScript per frame on the development Mac at 560 × 460 CSS px. Phones will be slower; measure them. It adds about 1–2 kB, not 133 kB.

```ts
const GRID = 36
const EXTENT = 1.5
const PITCH = 0.62

type Projected = { x: number; y: number; depth: number }

function height(x: number, z: number) {
  const bowl = 0.28 * (x * x + z * z)
  const valley = 0.42 * Math.exp(-((x - 0.6) ** 2 + (z + 0.4) ** 2) * 4)
  return bowl - valley + 0.12 * Math.sin(3 * x) * Math.cos(2.5 * z)
}

function project(
  x: number,
  y: number,
  z: number,
  yaw: number,
  w: number,
  h: number,
): Projected {
  const rx = x * Math.cos(yaw) - z * Math.sin(yaw)
  const rz = x * Math.sin(yaw) + z * Math.cos(yaw)
  const ry = y * Math.cos(PITCH) - rz * Math.sin(PITCH)
  const depth = y * Math.sin(PITCH) + rz * Math.cos(PITCH) + 5
  const scale = (w * 0.95) / depth
  return { x: w / 2 + rx * scale, y: h * 0.64 - ry * scale, depth }
}
```

1. Project all `(GRID + 1)²` points. Build `GRID²` quads.
2. Sort quads by total depth, far to near.
3. Fill each quad by height, from `--secondary` (low) to `--primary` (high). Precompute a 32-step color ramp; do not build color strings in the loop. Stroke at 0.6 px in `--brand-4` at 33% opacity.
4. Draw the ball in `--brand-2` with a short trail. Move it with real gradient descent on `height`, using finite differences and a learning rate near 0.05. The valley must come from the function, not from a scripted path.
5. Read token values with `getComputedStyle` once per theme change. Cap `devicePixelRatio` at 2.

The test render used larger scale and clipped the top edge; the values above leave more room. Check the framing at each breakpoint.

Motion:

- Yaw drifts ±0.15 rad in 24 s. The ball rolls down in about 4 s, rests for 3 s, then starts from a new point. **A visible Pause button is required**, because motion lasts over 5 s (WCAG 2.2.2).
- Stop the loop when the canvas is off screen (`IntersectionObserver`) or the tab is hidden.
- The pointer adds up to ±0.1 rad of yaw. No drag control; dragging belongs to the widget.
- three.js is allowed only if the canvas cannot reach the wanted quality. Raw `three` 0.187.0 with just the classes needed measured 133 kB gzip. Load it with a dynamic `import()` after idle, from 1024 px only. Do not add react-three-fiber.

### Shell

- **Top bar:** `--background` at 92% with no blur, 1 px border. Breadcrumb in mono at 13 px. Reading progress is a thin line with a round marker at its end, like the ball.
- **Lessons drawer:** `--paper` ground. A vertical contour line with a node for each lesson; the current node is `--brand-2` with a dark ring.
- **Search:** wide field in the center from `lg`, mono shortcut hint.

### Lesson pages

- H1 and H2 in Sora 650. Reduce H2 to 1.75rem / 2.125rem, because Sora is wide.
- `LessonHero`: a static SVG contour pattern at the right, in `--border`, with a fade. No canvas.
- Callouts: `--paper` surface, 1 px border, icon in a 28 px round chip of the tone color at 15%. No thick left bar.
- Numbers and figure labels in mono. Do not set body text or long labels in mono.

### Reduced motion

Draw one frame: yaw 0.6, ball at the bottom, full trail visible. Do not start `requestAnimationFrame`. Hide the Pause button. Before JavaScript loads, show an inline SVG of the same scene to prevent layout shift.

### Risks

- Dark blue tech pages are common. The map idea and yellow ball must carry the identity; do not add neon glow or gradient text.
- A terrain can scare beginners. The H1 and the caption must say it in plain words: "Learning means rolling downhill to fewer mistakes."
- Canvas has the highest test cost: theme change, resize, battery, slow phones.

---

## 6. Direction C: Toy Blocks

**Mood:** a box of chunky wooden blocks; cheerful, physical, and impossible to be afraid of.

A model is something you build from simple parts. Each track is a block structure that grows.

### Tokens

```css
:root {
  --background: #fff2f6;
  --paper: #ffe3ec;
  --foreground: #2b0d1c;
  --card: #ffffff;
  --popover: #ffffff;
  --primary: #be0f62;
  --primary-foreground: #ffffff;
  --secondary: #ffd6e4;
  --muted: #ffe3ec;
  --muted-foreground: #70475a;
  --accent: #ffd0e2;
  --accent-foreground: #860843;
  --destructive: #b42318;
  --success: #17693f;
  --border: #f2bdd0;
  --input: #a8748a;
  --ring: #be0f62;
  --card-foreground: #2b0d1c;
  --popover-foreground: #2b0d1c;
  --secondary-foreground: #2b0d1c;
  --viz-grid: #f2bdd0;
  --chart-4: var(--primary);
  --brand-2: #ffc61a;
  --brand-3: #2f7bf0;
  --brand-4: #1fa866;
}

.dark {
  --background: #1b0a13;
  --paper: #26101c;
  --foreground: #ffeaf2;
  --card: #2d1523;
  --popover: #371b2c;
  --primary: #ff8dbf;
  --primary-foreground: #33021a;
  --secondary: #432136;
  --muted: #371b2c;
  --muted-foreground: #d3a6ba;
  --accent: #5a1f3d;
  --accent-foreground: #ffd2e5;
  --destructive: #ff9a8a;
  --success: #72dba0;
  --border: #532b42;
  --input: #966479;
  --ring: #ff8dbf;
  --card-foreground: #ffeaf2;
  --popover-foreground: #ffeaf2;
  --secondary-foreground: #ffeaf2;
  --viz-grid: #532b42;
  --chart-4: var(--primary);
  --brand-2: #ffd24d;
  --brand-3: #6ca8ff;
  --brand-4: #4fd08f;
}
```

`--radius: 1rem`. Outlines are 2 px on landing and shell surfaces. Lesson surfaces keep 1 px.

### Type

| Role    | Font                                       | Package                              | Latin file |
| ------- | ------------------------------------------ | ------------------------------------ | ---------- |
| Display | Nunito Variable, 800–900, tracking -0.03em | `@fontsource-variable/nunito` 5.3.1  | 39 kB      |
| Body    | Figtree Variable, 400–600                  | `@fontsource-variable/figtree` 5.3.1 | 20 kB      |
| Numbers | Geist Mono Variable (keep)                 | already installed                    | 23 kB      |

Family names: `'Nunito Variable'`, `'Figtree Variable'`.

### Landing page

1. **Hero.** Centered H1 `clamp(2.5rem, 8vw, 6rem)`, weight 900, line-height 0.95. Short paragraph and two pressable buttons. Below: a stage with the widget in the center and two block groups at its sides from `lg`. Below `lg`, one row of three small blocks sits above the widget.
2. **How a lesson works.** Three wide blocks that fit together like a puzzle: Read (pink), Play (yellow), Check (green). One row from `md`, one column on phones.
3. **Learning path as a shelf.** Track cards in a two-column grid from `lg`, with the first card full width. Each card has a block structure on top and its lesson list below. The list is always visible; no accordion.
4. **Track card.** `bg-card`, 2 px border, 6 px solid bottom edge in the track color. One block per lesson: solid when done, outlined when not. Count text is always shown too.
5. **Closing.** Full-width yellow band (`--brand-2` with dark text `#2B0D1C`), one line, main button.
6. **Footer.** `--paper` ground, a row of flat block tops as the upper edge, the same links.

| Track id          | Color       | Structure                                          |
| ----------------- | ----------- | -------------------------------------------------- |
| `start-here`      | `--primary` | Three steps down with a ball                       |
| `supervised`      | `--brand-3` | Bars that rise along a line                        |
| `generalization`  | `--brand-2` | A block that does and one that does not fit a hole |
| `unsupervised`    | `--brand-4` | Three separate groups                              |
| `neural-networks` | `--primary` | Three columns joined by rods                       |
| `deep-learning`   | `--brand-3` | A pyramid of layers                                |
| `beyond`          | `--brand-2` | Loose blocks that form a star                      |

### 3D technique: CSS 3D cuboids

Rendered in Chrome and works. Only three faces are visible, so only three are made.

```css
.block-scene {
  perspective: 1100px;
}
.block {
  --s: 96px;
  position: relative;
  width: var(--s);
  height: var(--s);
  transform-style: preserve-3d;
  transform: rotateX(-28deg) rotateY(-38deg);
}
.block > * {
  position: absolute;
  inset: 0;
  border-radius: 4px;
  display: grid;
  place-items: center;
}
.block-front {
  background: var(--c);
  transform: translateZ(calc(var(--s) / 2));
}
.block-side {
  background: color-mix(in oklab, var(--c) 78%, #2b0d1c);
  transform: rotateY(90deg) translateZ(calc(var(--s) / 2));
}
.block-top {
  background: color-mix(in oklab, var(--c) 70%, white);
  transform: rotateX(90deg) translateZ(calc(var(--s) / 2));
}
```

- Keep face radius at 4 px or less. At 10 px the test showed a gap at the shared corner.
- Rotate one parent scene, not each block. Place blocks with `translate3d` in multiples of `--s`.
- Use at most 16 live CSS 3D blocks (48 faces) on the page. Draw the seven track structures as static isometric SVG.
- Yaw must stay between -10° and -80°, or a missing face shows.
- Labels on blocks are simple symbols: `w`, `x`, `+`, `?`. They are decoration.

Motion:

- **Load:** blocks fall and settle once with a spring (stiffness 260, damping 22), 60 ms apart, under 1.2 s in total.
- **Pointer:** the scene yaws ±8°. Track cards lift 4 px on hover.
- **Press:** the button moves down 4 px and its solid edge shrinks from 4 px to 0, 90 ms.
- **Complete:** the lesson's block turns from outline to solid with one 240 ms bounce.

### Shell

- **Top bar:** `--card` ground with a 2 px bottom border. Reading progress is 5 px tall with round ends. The Lessons button is a pressable block.
- **Lessons drawer:** one colored 28 px block with the track number per track. The current lesson is a pill in `--accent`.
- **Buttons:** add the bottom edge only through a landing and shell class. Do not change `buttonVariants` for all sizes; playground toolbars would grow and shift.

### Lesson pages

- Page background is `--card` in light mode (white), not pink, so long reading stays neutral. Set it on the lesson `<article>`.
- H1 Nunito 900, H2 Nunito 800. Body Figtree 400 at the current size.
- Callouts: full 1 px border, `--radius` corners, and a 32 px flat square block that holds the icon. Keep the current tones.
- Quick checks may use the pressable look, but only if it is CSS and does not change layout or behavior.

### Reduced motion

Blocks are in the final built pose from first paint. No fall, no yaw, no lift. A press changes color only.

### Risks

- It can feel made for children. Limit: no faces, no confetti, no baby language. Keep the lesson pages plain.
- Pink may split opinion. Get the owner's view of the landing page before restyling the shell.
- It is the nearest to Duolingo. The block structures must carry the identity, not the button style.

---

## 7. Engineering

### Libraries

All versions below were published on or before 2026-12-06, so they are over two weeks old. Use exact versions.

| Package                                                                                                   | Version              | Used by          | Cost                                                 |
| --------------------------------------------------------------------------------------------------------- | -------------------- | ---------------- | ---------------------------------------------------- |
| `@fontsource-variable/bricolage-grotesque`, `@fontsource-variable/instrument-sans`                        | 5.3.1                | A                | 71 kB Latin woff2                                    |
| `@fontsource-variable/sora`, `@fontsource-variable/hanken-grotesk`, `@fontsource-variable/jetbrains-mono` | 5.3.1                | B                | 109 kB Latin woff2                                   |
| `@fontsource-variable/nunito`, `@fontsource-variable/figtree`                                             | 5.3.1                | C                | 59 kB Latin woff2                                    |
| `motion`                                                                                                  | 14.14.0 (2026-11-13) | C only; optional | 32 kB gzip with `LazyMotion`, `domAnimation` and `m` |
| `three`                                                                                                   | 0.187.0 (2026-10-30) | B fallback only  | 133 kB gzip, lazy                                    |

- A and B need no animation library. Use CSS and one pointer handler.
- C may use `motion` for springs. Import `LazyMotion` and `domAnimation` from `motion/react`, and `m` from `motion/react-m` (`import * as m`). The normal `motion` component with scroll hooks measured 52 kB. Do not use `motion` 15; it is only days old as a major version.
- Remove `@fontsource-variable/fraunces` when its last use is gone. Remove `@fontsource-variable/geist` in all three directions. In B also remove `@fontsource-variable/geist-mono`.
- Import each font's default `index.css` (weight axis only). The Bricolage optical-size file is 77 kB; do not use it.

Costs were measured on 2026-12-23: `bun build --minify` with React external, then `gzip -9`.

### Bundle budget

Baseline from `vite build`: main JavaScript 446.73 kB (137.55 kB gzip); main CSS 120.30 kB (19.59 kB gzip); Fraunces + Geist + Geist Mono Latin 89 kB.

| Item                             | Limit                                                                       |
| -------------------------------- | --------------------------------------------------------------------------- |
| Main JavaScript chunk            | +5 kB gzip                                                                  |
| Landing route chunk, total added | A: 12 kB. B: 15 kB. C: 45 kB (gzip)                                         |
| Main CSS                         | +6 kB gzip                                                                  |
| Latin fonts on first load        | 115 kB                                                                      |
| Lazy 3D, if used                 | 150 kB gzip, never on lesson pages                                          |
| Landing LCP / CLS                | under 2.5 s / under 0.05. The LCP element must be the H1, not the 3D object |

Animation code stays in the landing chunk. Do not import it from the shell or from `@/components/lesson`.

### Contrast (WCAG 2.x, computed from the token values)

Text needs 4.5:1. Control borders and graphics need 3:1.

| Pair                               | A light | A dark | B light | B dark | C light | C dark |
| ---------------------------------- | ------- | ------ | ------- | ------ | ------- | ------ |
| `foreground` on `background`       | 14.05   | 15.18  | 15.89   | 16.61  | 16.38   | 16.64  |
| `foreground` on `card`             | 15.15   | 12.89  | 17.20   | 14.65  | 17.84   | 14.72  |
| `foreground` on `paper`            | 12.81   | 13.67  | 14.49   | 15.57  | 14.82   | 15.59  |
| `muted-foreground` on `background` | 6.22    | 8.49   | 6.71    | 9.02   | 7.04    | 9.03   |
| `muted-foreground` on `card`       | 6.71    | 7.21   | 7.27    | 7.96   | 7.67    | 7.99   |
| `muted-foreground` on `paper`      | 5.67    | 7.64   | 6.12    | 8.46   | 6.37    | 8.46   |
| `muted-foreground` on `muted`      | 5.67    | 6.51   | 6.12    | 7.31   | 6.37    | 7.32   |
| `primary` on `background`          | 5.41    | 8.08   | 6.69    | 9.17   | 5.61    | 8.92   |
| `primary` on `card`                | 5.84    | 6.86   | 7.24    | 8.09   | 6.11    | 7.89   |
| `primary` on `paper`               | 4.94    | 7.28   | 6.10    | 8.60   | 5.08    | 8.36   |
| `primary-foreground` on `primary`  | 5.73    | 8.50   | 7.11    | 8.89   | 6.11    | 8.42   |
| `accent-foreground` on `accent`    | 8.10    | 9.57   | 8.21    | 9.15   | 7.21    | 9.18   |
| `foreground` on `secondary`        | 12.14   | 10.72  | 13.30   | 12.43  | 13.58   | 12.12  |
| `success` on `background`          | 5.88    | 9.84   | 5.96    | 11.53  | 6.16    | 11.23  |
| `success` on `paper`               | 5.37    | 8.86   | 5.44    | 10.81  | 5.57    | 10.53  |
| `destructive` on `background`      | 6.20    | 8.04   | 5.81    | 8.82   | 6.03    | 9.31   |
| `input` on `background`            | 3.02    | 4.02   | 3.18    | 4.29   | 3.48    | 3.99   |
| `input` on `card`                  | 3.26    | 3.41   | 3.45    | 3.78   | 3.79    | 3.53   |
| dark ink on `brand-2`              | 8.61    | 9.62   | 11.48   | 12.52  | 11.33   | 12.38  |

Lowest existing viz color on the new `--background` and `--card`, with viz values unchanged (`--viz-grid` is decoration and excluded):

| Direction | Light                  | Dark              |
| --------- | ---------------------- | ----------------- |
| A         | 3.09 (`viz-highlight`) | 4.74 (`viz-axis`) |
| B         | 3.07 (`viz-highlight`) | 5.47 (`viz-axis`) |
| C         | 3.13 (`viz-highlight`) | 5.42 (`viz-axis`) |

Rules:

- `--border` is decorative and below 3:1. Inputs and outline controls must use `--input`.
- Text on `--brand-2` is always the dark ink of the direction, in both themes. Never white.
- `--brand-3` and `--brand-4` are not checked for small text. Use them for shapes and large icons.
- `Button` hover uses `bg-primary/80`, which lowers text contrast. Re-measure it, or replace it with a darker mix in light mode.
- `ring-ring/50` is half-transparent. New landing links must use a solid 2 px `outline-ring` with a 2 px offset.
- Callout tones and the drawer's current row are tints. Check them with a tool after the change.

### Accessibility

- One H1. Track titles stay H3 under the H2 "The learning path".
- Keep every lesson link in the DOM and reachable by Tab, in order, with no hover-only text.
- Status always has a shape or word as well as a color. Keep `LessonStatusDot` labels.
- Touch targets on the landing page and shell are at least 44 × 44 px.
- Content is visible without JavaScript animation. Never start text at `opacity: 0` and wait for an observer.
- `globals.css` already shortens CSS animation for reduced motion. That does not stop canvas, `motion`, pointer tilt or scroll timelines. Gate those with `useReducedMotion` or `@media (prefers-reduced-motion: no-preference)`.
- Test forced colors: 3D objects may vanish, but text and links must stay.

### Mobile rules (360 px)

- Side gutter 16 px. No horizontal scroll. Put `overflow-x: clip` on the hero section, not on a 3D parent.
- H1 at 36–40 px, four lines at most. The main button must be visible at 360 × 740.
- Order in the hero: eyebrow, H1, paragraph, buttons, one 3D object no taller than 200 px, widget.
- No pointer tilt on touch. No sticky track column below `md`.
- At most three live 3D objects at once. All others are flat SVG.
- Track rows: the title can wrap to two lines; minutes never wrap.
- Test 360, 768, 1024 and 1440 px, both themes, with 200% zoom.

### Other assets

- Update both `theme-color` values in `index.html` to the direction's `--background` values.
- `public/og.png`, the favicons and `site.webmanifest` still show the old brand. List them as follow-up work; do not block on them.

### Files to change

| File                                                                               | Change                                                                                                          |
| ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `package.json`, `bun.lock`                                                         | Fonts, and `motion` in C                                                                                        |
| `src/styles/globals.css`                                                           | Font imports, token values, `--brand-*`, base heading styles. Put the object CSS in a colocated file            |
| `src/routes/_app/index.tsx`, `src/routes/_app/-components/*`                       | Landing page. New landing-only files go in `-components/`, for example `track-stamp.tsx` with `track-stamp.css` |
| `src/components/app-shell/**`                                                      | Shell look                                                                                                      |
| `src/components/lesson/{callouts,lesson-hero,lesson-section,recap,lesson-nav}.tsx` | Class names only                                                                                                |
| `index.html`                                                                       | `theme-color`                                                                                                   |

A track object used on the landing page, in the drawer and in `LessonHero` belongs in `src/components/ui/`, without the pointer code.

If the three threads each build one direction, use one branch per direction. All of them edit `globals.css` and the landing page, so do not merge more than one. If they split one direction, merge tokens and fonts first; then landing and shell/lesson restyle can run in parallel.

### Do not touch

- Lesson text, order, titles, questions and quiz content. `src/lib/curriculum.ts` and `src/lib/glossary.ts` are read-only.
- `src/lib/ml/**` and `src/lib/progress.ts`.
- Playground components: every `src/routes/_app/<lesson>/**` file, `src/routes/_app/-supervised-shared/**`, `src/components/viz/**`, and the logic of `gradient-descent-teaser.tsx`.
- All routes other than the landing page and shell, including `/glossary`. They take the new look from tokens and shared components.
- The generated route tree. Do not edit it by hand.
- Viz hues, `--ml-*` names, storage keys and slugs.

### Done when

1. `bun run typecheck` and `bun run build` pass. `eslint` passes; `bun run lint` uses `--fix`, so check the diff after it.
2. `git diff --stat origin/main` shows no file from the "do not touch" list.
3. These pages work in both themes at 360 and 1440 px: `/`, `/what-is-ml`, `/perceptron`, `/multilayer-perceptron`, `/transformers`, `/glossary`.
4. Keyboard only: skip link → top bar → main button → widget → first lesson. ⌘K and the drawer open and close.
5. With reduced motion on, nothing moves on `/` until the visitor uses the widget.
6. Lighthouse accessibility is at least 95 on `/` and one lesson.
