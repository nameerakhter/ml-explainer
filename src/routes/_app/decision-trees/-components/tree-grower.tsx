import { useState } from 'react'

import { PetRegions, PetScatter } from '../../-supervised-shared/pet-scatter'

import { CriterionToggle } from './criterion-toggle'
import { PET_BOUNDS, PET_SAMPLES, questionText } from './pet-samples'
import { TreeDiagram } from './tree-diagram'

import { Playground, Readout, TryThis, Value } from '@/components/lesson'
import { ParamSlider, type PlotContextValue } from '@/components/viz'
import { PET_CLASSES, PETS } from '@/lib/ml/datasets/pets'
import {
  buildClassTree,
  type ClassNode,
  type Criterion,
  findLeaf,
  flattenTree,
  leaves,
  nodeBounds,
  predictClass,
  treeAccuracy,
} from '@/lib/ml/trees'

const MAX_DEPTH = 6
const GOAL_ACCURACY = 0.94

function grow(criterion: Criterion, maxDepth: number) {
  return buildClassTree(PET_SAMPLES, { criterion, maxDepth, classCount: 2, featureCount: 2 })
}

/** Grow a tree with a depth limit; the diagram and the map stay in sync. */
export default function TreeGrower() {
  const [depth, setDepth] = useState(2)
  const [criterion, setCriterion] = useState<Criterion>('gini')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const tree = grow(criterion, depth)
  const accuracy = treeAccuracy(tree, PET_SAMPLES)
  const leafCount = leaves(tree).length
  const accuracyOneLess = depth > 1 ? treeAccuracy(grow(criterion, depth - 1), PET_SAMPLES) : 0
  const allNodes = flattenTree(tree)
  // A selection from a deeper tree may not exist any more after the depth changes.
  const selected = allNodes.find((n) => n.id === selectedId) ?? null
  const selectedIsLeaf = selected !== null && !selected.split

  const bounds = selected ? nodeBounds(tree, selected.id, PET_BOUNDS) : null

  return (
    <Playground
      title="Grow a tree"
      description="The computer asks the best question, then repeats inside each side. Limit how deep it may go."
      legend={[
        { label: 'Cat box', color: 'var(--viz-class-a)', shape: 'area' },
        { label: 'Dog box', color: 'var(--viz-class-b)', shape: 'area' },
        { label: 'Question (split)', color: 'var(--viz-model)', shape: 'line' },
        { label: 'Selected node', color: 'var(--foreground)', shape: 'ring' },
      ]}
      onReset={() => {
        setDepth(2)
        setCriterion('gini')
        setSelectedId(null)
      }}
      readout={
        <Readout>
          <p>
            A depth-{depth} tree with <strong>{leafCount} leaves</strong> (boxes on the map). It labels{' '}
            <Value>{Math.round(accuracy * 100)}%</Value> of the training pets correctly.{' '}
            {selected ? (
              <>
                Selected {selectedIsLeaf ? 'leaf' : 'question'}: {pathText(tree, selected.id)}. It holds{' '}
                {selected.counts[0]} cats and {selected.counts[1]} dogs
                {selectedIsLeaf
                  ? `, so every pet that lands here is called a ${PET_CLASSES[selected.prediction]} (${Math.round((selected.counts[selected.prediction] / selected.samples) * 100)}% of its pets agree).`
                  : '.'}
              </>
            ) : (
              'Click a node in the diagram or a spot on the map to see its box.'
            )}
          </p>
        </Readout>
      }
      controls={
        <>
          <ParamSlider
            label="Maximum depth (questions in a row)"
            description="Deeper trees ask more questions in a row and cut finer boxes."
            value={depth}
            min={1}
            max={MAX_DEPTH}
            step={1}
            onChange={setDepth}
            valueText={(v) => `depth ${v}`}
          />
          <div className="self-end">
            <CriterionToggle value={criterion} onChange={setCriterion} />
          </div>
        </>
      }
      footer={
        <>
          <TryThis done={selectedIsLeaf}>Click a leaf in the diagram and find its box on the map.</TryThis>
          <TryThis done={accuracy >= GOAL_ACCURACY && accuracyOneLess < GOAL_ACCURACY}>
            Find the shallowest tree that labels at least {Math.round(GOAL_ACCURACY * 100)}% of the pets correctly.
          </TryThis>
          <TryThis done={accuracy === 1}>Grow the tree until it gets every training pet right. Look at the tiny boxes.</TryThis>
        </>
      }
    >
      <div className="grid min-w-0 gap-4">
        <PetScatter
          label={`Decision regions of a depth-${depth} tree with ${leafCount} leaves. Click the map to select the leaf for that spot.`}
          pets={PETS}
          onPick={({ weight, height }) => setSelectedId(findLeaf(tree, [weight, height]).id)}
          markerProps={(pet) => ({
            faded: bounds !== null && !inBounds([pet.weight, pet.height], bounds),
          })}
          background={(plot) => (
            <>
              <PetRegions resolution={64} predict={(w, h) => predictClass(tree, [w, h])} />
              <g aria-hidden="true">
                {allNodes
                  .filter((n) => n.split)
                  .map((n) => (
                    <SplitLine key={n.id || 'root'} node={n} tree={tree} plot={plot} />
                  ))}
              </g>
            </>
          )}
        >
          {(plot) =>
            bounds ? (
              <rect
                x={plot.x(bounds.min[0])}
                y={plot.y(bounds.max[1])}
                width={plot.x(bounds.max[0]) - plot.x(bounds.min[0])}
                height={plot.y(bounds.min[1]) - plot.y(bounds.max[1])}
                fill="none"
                stroke="var(--foreground)"
                strokeWidth={3}
                pointerEvents="none"
                aria-hidden="true"
              />
            ) : null
          }
        </PetScatter>
        <TreeDiagram tree={tree} selectedId={selected?.id ?? null} onSelect={setSelectedId} />
      </div>
    </Playground>
  )
}

function inBounds(x: number[], bounds: { min: number[]; max: number[] }) {
  return x.every((v, i) => v > bounds.min[i] - 1e-9 && v <= bounds.max[i] + 1e-9)
}

/** "weight ≤ 6.5 kg and height > 22.8 cm", or "all pets" for the root. */
function pathText(tree: ClassNode, id: string) {
  const parts: string[] = []
  let node: ClassNode | undefined = tree
  for (const step of id) {
    if (!node?.split) break
    parts.push(questionText(node.split.feature, node.split.threshold, step === 'L' ? '≤' : '>'))
    node = step === 'L' ? node.left : node.right
  }
  return parts.length ? parts.join(' and ') : 'all pets'
}

function SplitLine({ node, tree, plot }: { node: ClassNode; tree: ClassNode; plot: PlotContextValue }) {
  const b = nodeBounds(tree, node.id, PET_BOUNDS)
  const { feature, threshold } = node.split!
  const common = { stroke: 'var(--viz-model)', strokeWidth: Math.max(1.25, 3.5 - node.depth * 0.6) }
  return feature === 0 ? (
    <line x1={plot.x(threshold)} x2={plot.x(threshold)} y1={plot.y(b.min[1])} y2={plot.y(b.max[1])} {...common} />
  ) : (
    <line x1={plot.x(b.min[0])} x2={plot.x(b.max[0])} y1={plot.y(threshold)} y2={plot.y(threshold)} {...common} />
  )
}
