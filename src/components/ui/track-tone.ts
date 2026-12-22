/** Block color of each track, shared by the landing page and the lessons drawer. */
const TRACK_TONES: Record<string, string> = {
  'start-here': 'var(--primary)',
  supervised: 'var(--brand-3)',
  generalization: 'var(--brand-2)',
  unsupervised: 'var(--brand-4)',
  'neural-networks': 'var(--primary)',
  'deep-learning': 'var(--brand-3)',
  beyond: 'var(--brand-2)',
}

export function trackTone(trackId: string) {
  return TRACK_TONES[trackId] ?? 'var(--primary)'
}

export function toneStyle(tone: string) {
  return { '--c': tone } as React.CSSProperties
}
