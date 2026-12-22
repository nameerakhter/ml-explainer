import {
  BookOpenTextIcon,
  CircleHelpIcon,
  MousePointerClickIcon,
} from 'lucide-react'

import { cn } from '@/lib/utils'

const STEPS = [
  {
    icon: BookOpenTextIcon,
    title: 'Read',
    text: 'Short sections in plain words. Every new term has a definition one tap away.',
    tone: '[--c:var(--primary)]',
  },
  {
    icon: MousePointerClickIcon,
    title: 'Play',
    text: 'Drag points, turn knobs and press play. Each widget tells you in words what changed.',
    tone: '[--c:var(--brand-2)]',
  },
  {
    icon: CircleHelpIcon,
    title: 'Check',
    text: 'Small goals and quick questions show you what stuck. No scores, no sign-up.',
    tone: '[--c:var(--brand-4)]',
  },
] as const

/** Puzzle knob: half a circle that reaches into the next block. */
const KNOB =
  'after:absolute after:size-6 after:rounded-full after:border-2 after:border-(--c) after:bg-[color-mix(in_oklab,var(--c)_22%,var(--card))] after:[clip-path:inset(50%_0_0_0)] after:left-1/2 after:-translate-x-1/2 after:-bottom-[13px] md:after:left-auto md:after:translate-x-0 md:after:top-1/2 md:after:-translate-y-1/2 md:after:-right-[13px] md:after:bottom-auto md:after:[clip-path:inset(0_0_0_50%)]'

export default function HowItWorks() {
  return (
    <section aria-labelledby="how-heading">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-16 sm:px-6 xl:px-8">
        <h2 id="how-heading" className="text-center text-3xl md:text-4xl">
          How every lesson works
        </h2>
        <ol className="grid gap-4 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li
              key={step.title}
              className={cn(
                'relative flex flex-col gap-3 rounded-xl border-2 border-b-6 border-(--c) bg-[color-mix(in_oklab,var(--c)_22%,var(--card))] p-6',
                step.tone,
                index < STEPS.length - 1 ? KNOB : null,
              )}
            >
              <h3 className="flex items-center gap-2 text-2xl font-extrabold">
                <step.icon className="size-6" aria-hidden="true" />
                {step.title}
              </h3>
              <p className="text-base/relaxed">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
