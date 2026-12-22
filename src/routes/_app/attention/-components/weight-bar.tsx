/** One labelled heat bar: word, bar length = share, percentage. */
export default function WeightBar({
  label,
  share,
  note,
}: {
  label: React.ReactNode
  share: number
  note?: React.ReactNode
}) {
  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="w-20 shrink-0 truncate">{label}</span>
      <div className="bg-muted h-4 min-w-0 flex-1 overflow-hidden rounded" aria-hidden="true">
        <div className="bg-viz-highlight h-full" style={{ width: `${share * 100}%` }} />
      </div>
      <span className="tabular w-14 shrink-0 text-right">
        {note ?? `${(share * 100).toFixed(1)}%`}
      </span>
    </div>
  )
}
