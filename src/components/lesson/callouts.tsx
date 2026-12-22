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
      tone="border-viz-gradient bg-viz-gradient/5"
      iconTone="bg-viz-gradient/15 text-viz-gradient"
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
      tone="border-muted-foreground/50 bg-muted/50"
      iconTone="bg-muted-foreground/15 text-muted-foreground"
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
      tone="border-viz-highlight bg-viz-highlight/10"
      iconTone="bg-viz-highlight/15 text-viz-highlight"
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
      tone="border-primary bg-primary/5"
      iconTone="bg-primary/15 text-primary"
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
      tone="border-viz-model bg-viz-model/5"
      iconTone="bg-viz-model/15 text-viz-model"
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
        'flex flex-col gap-2 rounded-xl border px-5 py-4',
        tone,
        className,
      )}
      style={style}
    >
      <p className="flex items-center gap-2.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
        <Icon className={cn('size-8 rounded-[4px] p-2', iconTone)} aria-hidden="true" />
        {label}
      </p>
      {title ? (
        <p className="font-display text-lg/snug font-extrabold">{title}</p>
      ) : null}
      <div className="flex flex-col gap-2 text-[0.975rem]/relaxed text-foreground/90">
        {children}
      </div>
    </aside>
  )
}
