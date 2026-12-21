import {
  Children,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useState,
} from 'react'

import { cn, invariant, type WithBasicProps } from '@/lib/utils'

type ScrollyContextValue = {
  active: number
  setActive: (index: number) => void
  count: number
}

const ScrollyContext = createContext<ScrollyContextValue | null>(null)
const StepIndexContext = createContext(-1)

type ScrollyProps = WithBasicProps<React.PropsWithChildren>

/**
 * Scrollytelling block. Prose steps scroll on the left; the `ScrollyFigure`
 * stays pinned on the right and receives the active step index.
 * On narrow screens the figure pins below the top bar and the steps scroll
 * under it; a step turns active in the band just below the figure.
 *
 * ```tsx
 * <Scrolly>
 *   <ScrollyFigure>{(step) => <MyChart step={step} />}</ScrollyFigure>
 *   <ScrollyStep>First idea…</ScrollyStep>
 *   <ScrollyStep>Second idea…</ScrollyStep>
 * </Scrolly>
 * ```
 */
export function Scrolly({ children, className, style }: ScrollyProps) {
  const [active, setActive] = useState(0)
  const items = Children.toArray(children)
  const figure = items.find(
    (child) => isValidElement(child) && child.type === ScrollyFigure,
  )
  const steps = items.filter((child) => child !== figure)

  return (
    <ScrollyContext value={{ active, setActive, count: steps.length }}>
      <div
        className={cn(
          'relative grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-10',
          className,
        )}
        style={style}
      >
        <div className="sticky top-[calc(var(--top-bar-height)+0.5rem)] z-20 self-start lg:order-2 lg:top-[calc(var(--top-bar-height)+2rem)]">
          {figure}
        </div>
        <div className="flex flex-col gap-[40vh] pt-[10vh] pb-[30vh] lg:order-1 lg:gap-[50vh] lg:py-[20vh]">
          {steps.map((step, index) => (
            <StepIndexContext key={index} value={index}>
              {step}
            </StepIndexContext>
          ))}
        </div>
      </div>
    </ScrollyContext>
  )
}

type ScrollyStepProps = WithBasicProps<React.PropsWithChildren>

/** One block of prose. It becomes active when it reaches the middle of the screen (50–60% down). */
export function ScrollyStep({ children, className, style }: ScrollyStepProps) {
  const context = useContext(ScrollyContext)
  const index = useContext(StepIndexContext)
  invariant(context, 'ScrollyStep must be used inside <Scrolly>')
  const { active, setActive } = context
  const isActive = active === index

  const observe = useCallback(
    (node: HTMLDivElement | null) => {
      if (!node) return
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActive(index)
        },
        // Active band: 50–60% of the viewport, below the phone's pinned figure.
        { rootMargin: '-50% 0px -40% 0px' },
      )
      observer.observe(node)
      return () => observer.disconnect()
    },
    [index, setActive],
  )

  return (
    <div
      ref={observe}
      aria-current={isActive ? 'step' : undefined}
      className={cn(
        'relative flex flex-col gap-3 rounded-xl border bg-card p-5 text-[1.0625rem]/relaxed shadow-sm transition-opacity duration-200',
        isActive ? 'opacity-100' : 'opacity-50',
        className,
      )}
      style={style}
    >
      {children}
    </div>
  )
}

type ScrollyFigureProps = WithBasicProps<{
  /** Render the figure for the active step (0-based). */
  children: (step: number) => React.ReactNode
}>

/** The pinned visual. Must be a direct child of `Scrolly`. */
export function ScrollyFigure({
  children,
  className,
  style,
}: ScrollyFigureProps) {
  const context = useContext(ScrollyContext)
  invariant(context, 'ScrollyFigure must be used inside <Scrolly>')

  return (
    <div
      className={cn(
        'flex max-h-[40vh] flex-col gap-2 overflow-hidden rounded-xl border bg-card p-3 shadow-sm lg:max-h-none lg:p-5',
        className,
      )}
      style={style}
    >
      <p className="tabular text-xs text-muted-foreground" aria-live="polite">
        Step {context.active + 1} of {context.count}
      </p>
      {children(context.active)}
    </div>
  )
}

/** Active step index of the nearest `Scrolly`, for custom figures. */
export function useScrollyStep() {
  const context = useContext(ScrollyContext)
  invariant(context, 'useScrollyStep must be used inside <Scrolly>')
  return context.active
}
