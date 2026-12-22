import { useState } from 'react'

import { Playground, Readout, TryThis, Value } from '@/components/lesson'
import { DataPoint, ParamSlider, Plot, usePlot } from '@/components/viz'
import { connectedPieces, makeGraphPoints, nearestNeighbors } from '@/lib/ml/tsne'

const POINTS = makeGraphPoints()
const START = 3

export default function NeighborGraph() {
  const [k, setK] = useState(START)
  const [joined, setJoined] = useState(false)
  const neighbors = nearestNeighbors(POINTS, k)
  const pieces = connectedPieces(neighbors)

  const change = (next: number) => {
    setK(next)
    if (connectedPieces(nearestNeighbors(POINTS, next)) === 1) setJoined(true)
  }

  return (
    <Playground
      title="Step 1 of UMAP: build a neighbor graph"
      description="This draws only the graph. It does not run UMAP."
      legend={[
        { label: 'Point', color: 'var(--viz-data)', shape: 'circle' },
        { label: 'Link to a near neighbor', color: 'var(--viz-model)', shape: 'line' },
      ]}
      onReset={() => change(START)}
      readout={
        <Readout>
          <p>
            Each point links to its <Value>{k}</Value> nearest neighbors. The graph has <Value>{pieces}</Value>{' '}
            {pieces === 1 ? 'connected piece, so every group is joined to the rest.' : 'separate pieces. No path leads from one piece to another.'}
          </p>
        </Readout>
      }
      controls={
        <ParamSlider
          className="sm:col-span-2"
          label="Neighbors (k)"
          value={k}
          onChange={change}
          min={2}
          max={20}
          step={1}
          description="UMAP calls this setting n_neighbors."
        />
      }
      footer={<TryThis done={joined}>Raise k until the whole graph is one piece.</TryThis>}
    >
      <Plot
        label={`Neighbor graph with ${k} neighbors per point, ${pieces} connected pieces`}
        xDomain={[0, 10]}
        yDomain={[0, 10]}
        axes={false}
        grid={false}
      >
        <Edges neighbors={neighbors} />
        {POINTS.map(([px, py], i) => (
          <DataPoint key={i} x={px} y={py} radius={4.5} />
        ))}
      </Plot>
    </Playground>
  )
}

function Edges({ neighbors }: { neighbors: number[][] }) {
  const { x, y } = usePlot()
  return (
    <g stroke="var(--viz-model)" strokeWidth={1.2} opacity={0.6}>
      {neighbors.flatMap((row, i) =>
        row.map((j) => (
          <line key={`${i}-${j}`} x1={x(POINTS[i][0])} y1={y(POINTS[i][1])} x2={x(POINTS[j][0])} y2={y(POINTS[j][1])} />
        )),
      )}
    </g>
  )
}
