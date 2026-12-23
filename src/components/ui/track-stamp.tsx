import { Postmark } from '@/components/ui/postmark'
import { CURRICULUM } from '@/lib/curriculum'
import { cn } from '@/lib/utils'

import './track-stamp.css'

type StampArt = {
  label: string
  ground: string
  motif: React.ReactNode
}

const WHITE = 'bg-(--stamp-1) text-(--stamp-paper)'
const BLUE = 'bg-(--stamp-3) text-(--stamp-paper)'
const GREEN = 'bg-(--stamp-4) text-(--stamp-paper)'
const GOLD = 'bg-(--stamp-2) text-(--stamp-ink)'

// Motifs share one 140 x 180 grid and a 10px stroke.
const ART: Record<string, StampArt> = {
  'start-here': {
    label: 'Start',
    ground: WHITE,
    motif: (
      <>
        <path d="M12 45C20 112 52 140 130 140" />
        <circle cx="54" cy="60" r="18" fill="currentColor" stroke="none" />
      </>
    ),
  },
  supervised: {
    label: 'Supervised',
    ground: BLUE,
    motif: (
      <>
        <path d="M14 145 126 35" />
        <path
          d="M30 98h.1M48 138h.1M62 72h.1M94 104h.1M92 40h.1M122 72h.1"
          strokeWidth="18"
        />
      </>
    ),
  },
  generalization: {
    label: 'Generalize',
    ground: GREEN,
    motif: (
      <>
        <circle cx="66" cy="96" r="56" />
        <circle cx="66" cy="96" r="24" />
        <path d="M108 44h.1" strokeWidth="26" />
      </>
    ),
  },
  unsupervised: {
    label: 'Unsupervised',
    ground: GOLD,
    motif: (
      <>
        <circle cx="42" cy="50" r="30" />
        <circle cx="100" cy="90" r="30" />
        <circle cx="48" cy="136" r="30" />
        <path d="M42 50h.1M100 90h.1M48 136h.1" strokeWidth="20" />
      </>
    ),
  },
  'neural-networks': {
    label: 'Networks',
    ground: WHITE,
    motif: (
      <>
        <path
          d="M22 50 70 40 118 70M22 50l48 50 48-30M22 130l48-90M22 130l48-30 48 20M70 160l48-40M22 130l48 30"
          strokeWidth="4"
        />
        <path
          d="M22 50h.1M22 130h.1M70 40h.1M70 100h.1M70 160h.1M118 70h.1M118 120h.1"
          strokeWidth="22"
        />
      </>
    ),
  },
  'deep-learning': {
    label: 'Deep',
    ground: BLUE,
    motif: (
      <>
        <path
          d="M14 20h78v78H14zM40 20v78M66 20v78M14 46h78M14 72h78"
          strokeWidth="6"
        />
        <path d="M58 112h42v42H58zM79 112v42M58 133h42" strokeWidth="6" />
        <path d="M108 148h20v20h-20z" fill="currentColor" />
      </>
    ),
  },
  beyond: {
    label: 'Beyond',
    ground: GREEN,
    motif: (
      <>
        <path
          d="m82 52 13 31 33 3-25 22 8 33-29-18-29 18 8-33-25-22 33-3Z"
          fill="currentColor"
        />
        <path d="M14 30h.1M40 54h.1M22 92h.1M40 150h.1M16 134h.1M52 22h.1" />
      </>
    ),
  },
}

type TrackStampProps = Omit<React.ComponentProps<'div'>, 'children'> & {
  trackId: string
  size: 'sm' | 'md' | 'lg' | 'album'
  /** 3D pose from `md` up. */
  tilted?: boolean
  postmarked?: boolean
}

/** The postage stamp of a track. Decoration: the text next to it carries the name. */
export function TrackStamp({
  trackId,
  size,
  tilted,
  postmarked,
  className,
  ...props
}: TrackStampProps) {
  const art = ART[trackId] ?? ART['start-here']
  const number = CURRICULUM.findIndex((track) => track.id === trackId) + 1
  const small = size === 'sm'

  return (
    <div
      aria-hidden="true"
      className={cn('stamp-scene pointer-events-none shrink-0', className)}
      {...props}
    >
      <div
        className={cn(
          'stamp',
          size === 'album' ? 'stamp-lg stamp-album' : `stamp-${size}`,
          tilted && 'stamp-3d',
        )}
      >
        <div className="stamp-shadow" />
        <div className="stamp-edge" />
        <div className="stamp-face">
          <div className={cn('stamp-art', art.ground)}>
            {small ? null : (
              <>
                <span className="absolute top-1.5 left-2 font-display text-2xl leading-none font-extrabold">
                  {number}
                </span>
                <span className="absolute inset-x-1 bottom-1.5 truncate text-center text-[0.625rem] font-semibold tracking-wider uppercase md:text-[0.6875rem]">
                  {art.label}
                </span>
              </>
            )}
          </div>
        </div>
        <svg
          viewBox="0 0 140 180"
          fill="none"
          stroke="currentColor"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={cn('stamp-motif', art.ground, 'bg-transparent')}
        >
          {art.motif}
        </svg>
        {postmarked ? <Postmark className="stamp-postmark" /> : null}
      </div>
    </div>
  )
}

/** A square of the track's stamp color. */
export function TrackSwatch({ trackId }: { trackId: string }) {
  const art = ART[trackId] ?? ART['start-here']
  return (
    <span aria-hidden="true" className={cn('size-2.5 shrink-0', art.ground)} />
  )
}
