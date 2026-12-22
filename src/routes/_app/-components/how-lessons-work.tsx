const STEPS = [
  {
    title: 'Read',
    text: 'Short sections in plain words. Every new term has a definition one tap away.',
    marker: 'top-[18%] left-[16.667%]',
  },
  {
    title: 'Play',
    text: 'Drag points, turn knobs and press play. Each widget tells you in words what changed.',
    marker: 'top-1/2 left-1/2',
  },
  {
    title: 'Check',
    text: 'Small goals and quick questions show you what stuck. No scores, no sign-up.',
    marker: 'top-[82%] left-[83.333%]',
  },
] as const

/** Read → Play → Check, drawn as three points on one descending line. */
export default function HowLessonsWork() {
  return (
    <div className="flex flex-col gap-4">
      <div aria-hidden="true" className="relative hidden h-40 md:block">
        <svg
          viewBox="0 0 600 100"
          preserveAspectRatio="none"
          className="size-full text-primary"
        >
          <path
            d="M0 10C40 10 60 18 100 18C190 18 220 50 300 50S420 82 500 82C540 82 560 86 600 80"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        {STEPS.map((step) => (
          <span
            key={step.title}
            className={`absolute size-5 -translate-1/2 rounded-full border-2 border-brand-ink bg-brand-2 ${step.marker}`}
          />
        ))}
      </div>
      <ol className="grid gap-6 md:grid-cols-3">
        {STEPS.map((step, index) => (
          <li
            key={step.title}
            className="flex flex-col gap-2 md:px-4 md:text-center"
          >
            <p className="flex items-baseline gap-2 md:justify-center">
              <span className="tabular text-sm text-primary">{index + 1}</span>
              <span className="font-display text-xl font-semibold">
                {step.title}
              </span>
            </p>
            <p className="text-sm/relaxed text-muted-foreground">{step.text}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}
