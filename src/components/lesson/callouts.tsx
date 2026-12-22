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
      chipTone="bg-viz-gradient/15"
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
      chipTone="bg-muted-foreground/15"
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
      chipTone="bg-viz-highlight/15"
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
      chipTone="bg-primary/15"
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
      chipTone="bg-viz-model/15"
      iconTone="text-viz-model"
    />
  )
}

type CalloutFrameProps = CalloutProps & {
  icon: LucideIcon
  label: string
  chipTone: string
  iconTone: string
}

function CalloutFrame({
  icon: Icon,
  label,
  chipTone,
  iconTone,
  title,
  children,
  className,
  style,
}: CalloutFrameProps) {
  return (
    <aside
      className={cn(
        'flex flex-col gap-2 rounded-xl border bg-paper px-5 py-4',
        className,
      )}
      style={style}
    >
      <p className="flex items-center gap-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
        <span
          className={cn(
            'flex size-7 items-center justify-center rounded-full',
            chipTone,
          )}
        >
          <Icon className={cn('size-4', iconTone)} aria-hidden="true" />
        </span>
        {label}
      </p>
      {title ? (
        <p className="font-display text-lg/snug font-semibold">{title}</p>
      ) : null}
      <div className="flex flex-col gap-2 text-[0.975rem]/relaxed text-foreground/90">
        {children}
      </div>
    </aside>
  )
}
