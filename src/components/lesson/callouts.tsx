import {
  InfoIcon,
  LightbulbIcon,
  type LucideIcon,
  SparklesIcon,
  TriangleAlertIcon,
  WaypointsIcon,
} from 'lucide-react'

import { cn, type WithBasicProps } from '@/lib/utils'

type CalloutProps = WithBasicProps<
  React.PropsWithChildren<{
    /** Bold first line. Optional. */
    title?: React.ReactNode
  }>
>

/** "Think of it like…" — an everyday comparison. */
export function Analogy(props: CalloutProps) {
  return (
    <CalloutFrame
      {...props}
      icon={WaypointsIcon}
      label="Think of it like…"
      tone="bg-[color-mix(in_oklab,var(--viz-gradient)_16%,var(--card))]"
      iconTone="text-viz-gradient"
    />
  )
}

/** A side remark or simplification. */
export function Note(props: CalloutProps) {
  return (
    <CalloutFrame
      {...props}
      icon={InfoIcon}
      label="Note"
      tone="bg-[color-mix(in_oklab,var(--muted-foreground)_16%,var(--card))]"
      iconTone="text-muted-foreground"
    />
  )
}

/** A common mistake or a trap. */
export function Warning(props: CalloutProps) {
  return (
    <CalloutFrame
      {...props}
      icon={TriangleAlertIcon}
      label="Watch out"
      tone="bg-[color-mix(in_oklab,var(--viz-highlight)_16%,var(--card))]"
      iconTone="text-viz-highlight"
    />
  )
}

/** A real-world example. */
export function Example(props: CalloutProps) {
  return (
    <CalloutFrame
      {...props}
      icon={SparklesIcon}
      label="Real-world example"
      tone="bg-[color-mix(in_oklab,var(--primary)_16%,var(--card))]"
      iconTone="text-primary"
    />
  )
}

/** The one idea to remember from a section. */
export function KeyIdea(props: CalloutProps) {
  return (
    <CalloutFrame
      {...props}
      icon={LightbulbIcon}
      label="Key idea"
      tone="bg-[color-mix(in_oklab,var(--viz-model)_16%,var(--card))]"
      iconTone="text-viz-model"
    />
  )
}

type CalloutFrameProps = CalloutProps & {
  icon: LucideIcon
  label: string
  tone: string
  iconTone: string
}

function CalloutFrame({
  icon: Icon,
  label,
  tone,
  iconTone,
  title,
  children,
  className,
  style,
}: CalloutFrameProps) {
  return (
    <aside
      className={cn(
        'flex flex-col gap-2 rounded-lg border bg-card px-5 pb-4',
        className,
      )}
      style={style}
    >
      <p
        className={cn(
          '-ml-5 flex items-center gap-1.5 self-start rounded-tl-lg rounded-br-lg px-3 py-1.5 text-xs font-semibold tracking-wider uppercase',
          tone,
        )}
      >
        <Icon className={cn('size-4', iconTone)} aria-hidden="true" />
        {label}
      </p>
      {title ? (
        <p className="font-display text-lg/snug font-bold">{title}</p>
      ) : null}
      <div className="flex flex-col gap-2 text-[0.975rem]/relaxed text-foreground/90">
        {children}
      </div>
    </aside>
  )
}
