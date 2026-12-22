import { cn } from '@/lib/utils'

type LayerBarsProps = {
  title: string
  /** One sentence for readers: what a longer bar means. */
  help: string
  /** Row names, input side first. */
  names: string[]
  /** Values before the first step. */
  start: number[]
  /** Values now. */
  now: number[]
  /** Colour token for the bars. */
  color: string
  /** The bar spans 10^minLog (empty) to 10^maxLog (full). */
  minLog: number
  maxLog: number
  /** Accessible summary, spoken instead of the bars. */
  summary: string
  className?: string
}

const fmt = (v: number) => (v === 0 ? '0' : v >= 0.01 && v < 1000 ? Number(v.toPrecision(2)).toString() : v.toExponential(0).replace('e+', 'e'))

/**
 * Horizontal bars on a log scale: one row per layer, a dashed outline for "at the start" and a solid bar for "now".
 * Plain HTML, so the text stays 12px on a phone.
 */
export default function LayerBars({ title, help, names, start, now, color, minLog, maxLog, summary, className }: LayerBarsProps) {
  const width = (v: number) => {
    const log = Number.isFinite(v) && v > 0 ? Math.log10(v) : minLog
    return `${Math.max(2, Math.min(100, ((log - minLog) / (maxLog - minLog)) * 100))}%`
  }
  const ticks: number[] = []
  for (let e = Math.ceil(minLog); e <= maxLog; e += 2) ticks.push(e)

  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)} role="img" aria-label={`${title}. ${summary}`}>
      <p className="text-sm font-medium">{title}</p>
      <p className="text-muted-foreground text-xs">{help}</p>
      <div aria-hidden="true" className="flex flex-col gap-2">
        {names.map((name, i) => (
          <div key={name} className="grid grid-cols-[5.5rem_1fr_3.2rem] items-center gap-2 sm:grid-cols-[7rem_1fr_3.5rem]">
            <span className="text-xs/tight ">{name}</span>
            <div className="flex flex-col gap-0.5">
              <div className="bg-muted/50 h-2 rounded-sm">
                <div
                  className="h-full rounded-sm border border-dashed"
                  style={{ width: width(start[i]), borderColor: color, background: 'transparent' }}
                />
              </div>
              <div className="bg-muted/50 h-2.5 rounded-sm">
                <div className="h-full rounded-sm" style={{ width: width(now[i]), background: color }} />
              </div>
            </div>
            <span className="tabular text-right text-xs">{fmt(now[i])}</span>
          </div>
        ))}
        <div className="grid grid-cols-[5.5rem_1fr_3.2rem] items-center gap-2 sm:grid-cols-[7rem_1fr_3.5rem]">
          <span />
          <div className="relative h-4">
            {ticks.map((e) => (
              <span
                key={e}
                className="tabular text-muted-foreground absolute -translate-x-1/2 text-xs"
                style={{ left: `${((e - minLog) / (maxLog - minLog)) * 100}%` }}
              >
                {fmt(10 ** e)}
              </span>
            ))}
          </div>
          <span />
        </div>
      </div>
      <div aria-hidden="true" className="text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-2 w-5 rounded-sm border border-dashed" style={{ borderColor: color }} /> at the start
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-5 rounded-sm" style={{ background: color }} /> now
        </span>
        <span>(each tick is 100× bigger)</span>
      </div>
    </div>
  )
}
