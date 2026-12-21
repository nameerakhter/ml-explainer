import * as d3 from 'd3'

import { PET_COLORS } from '../../-supervised-shared/pet-scatter'

import { questionText } from './pet-samples'

import { PET_CLASSES } from '@/lib/ml/datasets/pets'
import type { ClassNode } from '@/lib/ml/trees'

const NODE_W = 112
const NODE_H = 46
const GAP_X = 12
const LEVEL_H = 84

type TreeDiagramProps = {
  tree: ClassNode
  selectedId: string | null
  onSelect: (id: string | null) => void
}

/** Node-link drawing of a classification tree. Selecting a node highlights its path. */
export function TreeDiagram({ tree, selectedId, onSelect }: TreeDiagramProps) {
  const root = d3.hierarchy(tree, (node) => (node.left && node.right ? [node.left, node.right] : null))
  const layout = d3.tree<ClassNode>().nodeSize([NODE_W + GAP_X, LEVEL_H])(root)
  const nodes = layout.descendants()
  const minX = Math.min(...nodes.map((n) => n.x)) - NODE_W / 2 - 4
  const maxX = Math.max(...nodes.map((n) => n.x)) + NODE_W / 2 + 4
  const maxY = Math.max(...nodes.map((n) => n.y)) + NODE_H + 4
  const width = maxX - minX

  const onPath = (id: string) => selectedId !== null && selectedId.startsWith(id)

  return (
    <div className="min-w-0 overflow-x-auto">
      <svg
        viewBox={`${minX} -4 ${width} ${maxY + 4}`}
        width={width}
        className="mx-auto block h-auto max-w-none"
        role="group"
        aria-label="Decision tree diagram"
      >
        {layout.links().map((link) => {
          const isYes = link.target.data.id.endsWith('L')
          const highlighted = onPath(link.target.data.id)
          const x1 = link.source.x
          const y1 = link.source.y + NODE_H
          const x2 = link.target.x
          const y2 = link.target.y
          return (
            <g key={link.target.data.id}>
              <path
                d={`M${x1},${y1} C${x1},${(y1 + y2) / 2} ${x2},${(y1 + y2) / 2} ${x2},${y2}`}
                fill="none"
                stroke={highlighted ? 'var(--foreground)' : 'var(--border)'}
                strokeWidth={highlighted ? 2.5 : 1.5}
              />
              <text x={(x1 + x2) / 2 + (isYes ? -10 : 10)} y={(y1 + y2) / 2} textAnchor="middle" className="fill-muted-foreground text-[11px]">
                {isYes ? 'yes' : 'no'}
              </text>
            </g>
          )
        })}
        {nodes.map((n) => {
          const node = n.data
          const isLeaf = !node.split
          const selected = node.id === selectedId
          const label = isLeaf
            ? `Leaf: ${PET_CLASSES[node.prediction]}. ${node.counts[0]} cats, ${node.counts[1]} dogs.`
            : `Question: ${questionText(node.split!.feature, node.split!.threshold)}? ${node.counts[0]} cats, ${node.counts[1]} dogs.`
          return (
            <g
              key={node.id || 'root'}
              transform={`translate(${n.x - NODE_W / 2}, ${n.y})`}
              role="button"
              tabIndex={0}
              aria-pressed={selected}
              aria-label={label}
              className="focus-visible:outline-hidden cursor-pointer [&:focus-visible>rect]:stroke-[3px]"
              onClick={() => onSelect(selected ? null : node.id)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  onSelect(selected ? null : node.id)
                }
              }}
            >
              <rect
                width={NODE_W}
                height={NODE_H}
                rx={8}
                fill={isLeaf ? PET_COLORS[node.prediction === 1 ? 1 : 0] : 'var(--card)'}
                fillOpacity={isLeaf ? 0.18 : 1}
                stroke={selected ? 'var(--foreground)' : onPath(node.id) ? 'var(--foreground)' : 'var(--border)'}
                strokeWidth={selected ? 2.5 : onPath(node.id) ? 1.75 : 1.25}
              />
              <text x={NODE_W / 2} y={18} textAnchor="middle" className="fill-foreground text-[11.5px] font-semibold">
                {isLeaf ? `→ ${PET_CLASSES[node.prediction]}` : `${questionText(node.split!.feature, node.split!.threshold)}?`}
              </text>
              <text x={NODE_W / 2} y={35} textAnchor="middle" className="fill-muted-foreground font-mono text-[11px]">
                ● {node.counts[0]}  ▲ {node.counts[1]}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}
