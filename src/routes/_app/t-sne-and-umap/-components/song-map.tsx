import { SONGS } from './songs'

import { Plot, type LegendItem } from '@/components/viz'
import { ClusterPoint, clusterLegend } from '@/lib/ml/cluster-marks'
import { SONG_GROUPS } from '@/lib/ml/tsne'

export const SONG_LEGEND: LegendItem[] = SONG_GROUPS.map((name, g) => clusterLegend(g, name))

type SongMapProps = {
  title: string
  points: readonly (readonly number[])[]
}

/**
 * A square 2D map of the 120 songs. Both axes use the same scale, and there are
 * no tick numbers because only who is near whom matters here.
 */
export default function SongMap({ title, points }: SongMapProps) {
  const xs = points.map((p) => p[0])
  const ys = points.map((p) => p[1])
  const centerX = (Math.min(...xs) + Math.max(...xs)) / 2
  const centerY = (Math.min(...ys) + Math.max(...ys)) / 2
  const half = 0.55 * Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), 1e-3)

  return (
    <figure className="min-w-0">
      <figcaption className="mb-1 text-sm font-medium">{title}</figcaption>
      <div className="rounded-lg border">
        <Plot
          label={`${title}: a 2D map of 120 songs in 5 groups`}
          xDomain={[centerX - half, centerX + half]}
          yDomain={[centerY - half, centerY + half]}
          axes={false}
          grid={false}
          aspectRatio={1}
          minHeight={200}
          maxHeight={420}
        >
          {points.map((p, i) => (
            <ClusterPoint key={i} x={p[0]} y={p[1]} cluster={SONGS.labels[i]} radius={3.5} />
          ))}
        </Plot>
      </div>
    </figure>
  )
}
