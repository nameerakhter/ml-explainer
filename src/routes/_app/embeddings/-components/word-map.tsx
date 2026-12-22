import { GROUP_STYLE } from './shared'

import {
  DataPoint,
  DraggablePoint,
  Plot,
  usePlot,
  type Point,
} from '@/components/viz'
import type { WordVector } from '@/lib/ml/datasets/words'

export type Segment = {
  from: readonly number[]
  to: readonly number[]
  color: string
  dashed?: boolean
}

type WordMapProps = {
  label: string
  description: string
  words: WordVector[]
  /** Words whose names are drawn bold, with a ring. */
  highlighted: string[]
  segments: Segment[]
  onSelect?: (word: string) => void
  /** The one word the reader can drag. */
  draggable?: { word: string; onMove: (next: Point) => void }
  /** Extra point, e.g. the result of a vector sum. */
  marker?: readonly number[]
}

export const MAP_LIMIT = 10.5

/** Square 2D map, so that angles look the same as they are. */
export function WordMap({
  label,
  description,
  words,
  highlighted,
  segments,
  onSelect,
  draggable,
  marker,
}: WordMapProps) {
  const dragged = words.find((item) => item.word === draggable?.word)

  return (
    <div className="mx-auto w-full max-w-130">
      <Plot
        label={label}
        description={description}
        xDomain={[-MAP_LIMIT, MAP_LIMIT]}
        yDomain={[-MAP_LIMIT, MAP_LIMIT]}
        aspectRatio={1}
        maxHeight={520}
        axes={false}
        margin={{ top: 8, right: 8, bottom: 8, left: 8 }}
      >
        <Origin />
        {segments.map((segment, index) => (
          <Line key={index} {...segment} />
        ))}
        {words.map((item) => (
          <Word
            key={item.word}
            item={item}
            bold={highlighted.includes(item.word)}
            hidePoint={item.word === dragged?.word}
            onSelect={onSelect}
          />
        ))}
        {marker ? (
          <DataPoint
            x={marker[0]}
            y={marker[1]}
            shape="cross"
            radius={8}
            color="var(--viz-highlight)"
          />
        ) : null}
        {dragged && draggable ? (
          <DraggablePoint
            key={dragged.word}
            x={dragged.vector[0]}
            y={dragged.vector[1]}
            onChange={draggable.onMove}
            label={`Word “${dragged.word}”`}
            color={GROUP_STYLE[dragged.group].color}
            shape={GROUP_STYLE[dragged.group].shape}
            radius={8}
          />
        ) : null}
      </Plot>
    </div>
  )
}

function Origin() {
  const { x, y } = usePlot()
  return (
    <g aria-hidden="true" stroke="var(--viz-axis)" strokeWidth={1}>
      <line x1={x(-MAP_LIMIT)} x2={x(MAP_LIMIT)} y1={y(0)} y2={y(0)} />
      <line x1={x(0)} x2={x(0)} y1={y(-MAP_LIMIT)} y2={y(MAP_LIMIT)} />
    </g>
  )
}

function Line({ from, to, color, dashed }: Segment) {
  const { x, y } = usePlot()
  return (
    <line
      aria-hidden="true"
      x1={x(from[0])}
      y1={y(from[1])}
      x2={x(to[0])}
      y2={y(to[1])}
      stroke={color}
      strokeWidth={2}
      strokeDasharray={dashed ? '5 4' : undefined}
    />
  )
}

function Word({
  item,
  bold,
  hidePoint,
  onSelect,
}: {
  item: WordVector
  bold: boolean
  hidePoint: boolean
  onSelect?: (word: string) => void
}) {
  const { x, y } = usePlot()
  const [vx, vy] = item.vector
  const style = GROUP_STYLE[item.group]

  return (
    // Keyboard users pick words with the select above the map.
    <g
      onClick={onSelect ? () => onSelect(item.word) : undefined}
      className={onSelect ? 'cursor-pointer' : undefined}
    >
      {hidePoint ? null : (
        <>
          <circle cx={x(vx)} cy={y(vy)} r={14} fill="transparent" />
          <DataPoint
            x={vx}
            y={vy}
            color={style.color}
            shape={style.shape}
            radius={5}
          />
        </>
      )}
      <text
        x={x(vx)}
        y={y(vy) - 10}
        textAnchor="middle"
        className={
          bold
            ? 'fill-foreground text-[13px] font-bold'
            : 'fill-muted-foreground text-[11px]'
        }
        stroke="var(--card)"
        strokeWidth={3}
        paintOrder="stroke"
      >
        {item.word}
      </text>
    </g>
  )
}
