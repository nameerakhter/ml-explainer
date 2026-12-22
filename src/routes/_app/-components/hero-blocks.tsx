import './toy-blocks.css'

import { toneStyle } from '@/components/ui/track-tone'
import { cn } from '@/lib/utils'

type Block = {
  x: number
  y: number
  z?: number
  tone: 'primary' | 'brand-2' | 'brand-3' | 'brand-4'
  label?: string
}

type BlockGroupProps = {
  blocks: Block[]
  className?: string
}

export const LEFT_BLOCKS: Block[] = [
  { x: 0, y: 0, tone: 'brand-3', label: 'x' },
  { x: 1, y: 0, tone: 'primary' },
  { x: 0, y: 1, tone: 'brand-2', label: 'w' },
  { x: 0, y: 0, z: 1, tone: 'brand-4' },
  { x: 0, y: 2, tone: 'primary', label: '+' },
]

export const RIGHT_BLOCKS: Block[] = [
  { x: 0, y: 0, tone: 'brand-2' },
  { x: 1, y: 0, tone: 'brand-4', label: '+' },
  { x: 1, y: 1, tone: 'brand-3' },
  { x: 1, y: 0, z: 1, tone: 'primary', label: 'w' },
  { x: 1, y: 2, tone: 'brand-2', label: '?' },
]

export const ROW_BLOCKS: Block[] = [
  { x: 0, y: 0, tone: 'brand-3', label: 'x' },
  { x: 1.25, y: 0, tone: 'brand-2', label: 'w' },
  { x: 2.5, y: 0, tone: 'primary', label: '?' },
]

/** Decorative blocks. Size them with `--s` on `className`. */
export default function BlockGroup({ blocks, className }: BlockGroupProps) {
  const cols = Math.max(...blocks.map((block) => block.x)) + 1
  const rows = Math.max(...blocks.map((block) => block.y)) + 1

  return (
    <div aria-hidden="true" className={cn('block-scene', className)}>
      <div
        className="block-group"
        style={{ '--cols': cols, '--rows': rows } as React.CSSProperties}
      >
        {blocks.map(({ x, y, z = 0, tone, label }, index) => (
          <div
            key={index}
            className="block"
            style={
              {
                ...toneStyle(`var(--${tone})`),
                '--x': x,
                '--y': y,
                '--z': z,
                '--i': index,
              } as React.CSSProperties
            }
          >
            <span
              className={cn(
                'block-front',
                tone === 'primary' ? 'text-primary-foreground!' : null,
              )}
            >
              {label}
            </span>
            <span className="block-side" />
            <span className="block-top" />
          </div>
        ))}
      </div>
    </div>
  )
}
