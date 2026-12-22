import { useState } from 'react'

import { GridView, signedStyle } from './grid-view'

import { Playground, Readout, Value } from '@/components/lesson'
import { ParamSlider } from '@/components/viz'
import { maxPool, shiftRight } from '@/lib/ml/convolution'
import { Segmented, TryThis } from '@/routes/_app/perceptron/-components/kit'

/** A made-up feature map (after ReLU): big numbers mark where a kernel found its pattern. */
const MAP = [
  [0, 1, 0, 0, 0, 0, 0, 0],
  [1, 9, 2, 0, 0, 0, 1, 0],
  [0, 2, 8, 1, 0, 0, 0, 0],
  [0, 0, 1, 7, 2, 0, 0, 0],
  [0, 0, 0, 2, 9, 1, 0, 0],
  [0, 0, 0, 0, 3, 8, 0, 0],
  [0, 1, 0, 0, 0, 2, 7, 0],
  [0, 0, 0, 0, 0, 0, 1, 0],
]

type Level = '1' | '2'

/** Max pool 2 × 2 once or twice and watch the map shrink. */
export default function PoolingDemo() {
  const [shift, setShift] = useState(0)
  const [level, setLevel] = useState<Level>('1')
  const [pick, setPick] = useState({ row: 0, col: 0 })

  const input = shiftRight(MAP, shift)
  const once = maxPool(input)
  const pooled = level === '1' ? once : maxPool(once)
  const unshifted = level === '1' ? maxPool(MAP) : maxPool(maxPool(MAP))
  const block = level === '1' ? 2 : 4
  const row = Math.min(pick.row, pooled.length - 1)
  const col = Math.min(pick.col, pooled.length - 1)
  const total = pooled.length * pooled.length
  const same = pooled.flat().filter((v, i) => v === unshifted.flat()[i]).length
  const blockValues = input.slice(row * block, (row + 1) * block).flatMap((r) => r.slice(col * block, (col + 1) * block))

  return (
    <Playground
      title="Max pooling: keep the loudest number"
      description="Each output cell looks at one block of the map and keeps only the largest number."
      legend={[
        { label: 'block being summarized', color: 'var(--viz-highlight)', shape: 'ring' },
        { label: 'larger number = stronger match', color: 'var(--viz-class-b)', shape: 'square' },
      ]}
      onReset={() => {
        setShift(0)
        setLevel('1')
        setPick({ row: 0, col: 0 })
      }}
      readout={
        <Readout>
          <p>
            The outlined block holds <Value>{blockValues.length}</Value> numbers. The largest is{' '}
            <Value>{pooled[row][col]}</Value>, so that is the output. The map went from{' '}
            <Value>8 × 8 = 64</Value> numbers to <Value>{`${pooled.length} × ${pooled.length} = ${total}`}</Value>.
          </p>
          <p>
            {shift === 0
              ? 'Now shift the input and see which outputs stay the same.'
              : `The input moved ${shift} pixel${shift > 1 ? 's' : ''} right. ${same} of ${total} outputs are unchanged.`}
          </p>
        </Readout>
      }
      controls={
        <>
          <Segmented
            label="Pooling layers"
            value={level}
            options={[
              { value: '1', label: 'Pool once' },
              { value: '2', label: 'Pool twice' },
            ]}
            onChange={setLevel}
          />
          <ParamSlider
            label="Shift input right"
            description="Move the whole pattern a few pixels."
            value={shift}
            min={0}
            max={2}
            step={1}
            valueText={(v) => `${v} pixel${v === 1 ? '' : 's'}`}
            onChange={setShift}
          />
        </>
      }
      footer={
        <TryThis
          goals={[
            { id: 'twice', label: 'Pool twice. How many numbers are left?', done: level === '2' },
            { id: 'shift', label: 'Shift the input by one pixel and count what stayed the same.', done: shift === 1 },
            {
              id: 'corner',
              label: 'Press the bottom-right output cell and find its block.',
              done: row === pooled.length - 1 && col === pooled.length - 1,
            },
          ]}
        />
      }
    >
      <div className="grid items-center gap-5 sm:grid-cols-[2fr_1fr]">
        <GridView
          label="Feature map, 8 × 8"
          grid={input}
          cellStyle={(v) => signedStyle(v, 9)}
          highlight={{ row: row * block, col: col * block, size: block }}
        />
        <GridView
          label={`Pooled, ${pooled.length} × ${pooled.length} (press a cell)`}
          grid={pooled}
          cellStyle={(v) => signedStyle(v, 9)}
          highlight={{ row, col, size: 1 }}
          action="show its block"
          onSelect={(r, c) => setPick({ row: r, col: c })}
          className={level === '1' ? 'mx-auto w-full max-w-56' : 'mx-auto w-full max-w-28'}
        />
      </div>
    </Playground>
  )
}
