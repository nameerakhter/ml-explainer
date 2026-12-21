type DataPointProps = {
  cx: number
  cy: number
  label: 0 | 1
  size?: number
  /** Draw a warning ring: the model gets this point wrong. */
  wrong?: boolean
  highlighted?: boolean
}

/** Class 0 is a blue circle, class 1 a red square, so shape alone also tells them apart. */
export default function DataPoint({ cx, cy, label, size = 6, wrong, highlighted }: DataPointProps) {
  return (
    <g>
      {wrong ? (
        <circle cx={cx} cy={cy} r={size + 4} fill="none" stroke="var(--foreground)" strokeWidth={1.5} strokeDasharray="2 2" />
      ) : null}
      {highlighted ? <circle cx={cx} cy={cy} r={size + 6} fill="none" stroke="var(--ml-margin)" strokeWidth={3} /> : null}
      {label === 0 ? (
        <circle cx={cx} cy={cy} r={size} fill="var(--ml-class-0)" stroke="var(--background)" strokeWidth={1.5} />
      ) : (
        <rect
          x={cx - size * 0.9}
          y={cy - size * 0.9}
          width={size * 1.8}
          height={size * 1.8}
          fill="var(--ml-class-1)"
          stroke="var(--background)"
          strokeWidth={1.5}
        />
      )}
    </g>
  )
}
