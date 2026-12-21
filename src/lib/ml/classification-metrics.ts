/**
 * Classification-metrics lesson: a spam filter that gives each email a score from 0 to 1.
 * Pick a threshold, and every email above it is flagged as spam. Pure functions, no React.
 */
import { gaussian, seededRandom } from './evaluation'

export type Email = {
  /** The model's spam score, from 0 (surely fine) to 1 (surely spam). */
  score: number
  spam: boolean
  /** A fixed 0..1 number that spreads dots vertically in charts. */
  jitter: number
}

export type ModelKind = 'strong' | 'weak'

export const EMAIL_COUNT = 300
export const SPAM_SHARE = 0.15

const MODEL_SHAPE: Record<ModelKind, { spamMean: number; hamMean: number; spread: number }> = {
  strong: { spamMean: 0.72, hamMean: 0.28, spread: 0.19 },
  weak: { spamMean: 0.6, hamMean: 0.38, spread: 0.2 },
}

const clamp01 = (value: number) => Math.max(0.001, Math.min(0.999, value))

/** 300 emails, 15% spam, scored by a model. The same emails for both models (same labels, same noise). */
export function makeEmails(model: ModelKind): Email[] {
  const rng = seededRandom(21)
  const shape = MODEL_SHAPE[model]
  const spamCount = Math.round(EMAIL_COUNT * SPAM_SHARE)
  return Array.from({ length: EMAIL_COUNT }, (_, i) => {
    const spam = i < spamCount
    const noise = gaussian(rng)
    const jitter = rng()
    const mean = spam ? shape.spamMean : shape.hamMean
    return { score: Math.round(clamp01(mean + shape.spread * noise) * 1000) / 1000, spam, jitter }
  })
}

export const EMAILS = { strong: makeEmails('strong'), weak: makeEmails('weak') }

export type Confusion = { tp: number; fp: number; fn: number; tn: number }

/** Flag every email with score >= threshold as spam, and count the four outcomes. */
export function confusionAt(emails: readonly Email[], threshold: number): Confusion {
  const counts = { tp: 0, fp: 0, fn: 0, tn: 0 }
  for (const email of emails) {
    const flagged = email.score >= threshold
    if (flagged && email.spam) counts.tp++
    else if (flagged) counts.fp++
    else if (email.spam) counts.fn++
    else counts.tn++
  }
  return counts
}

export type Metrics = {
  accuracy: number
  /** Of the emails flagged as spam, the share that really are. `null` when nothing is flagged. */
  precision: number | null
  /** Of the real spam, the share that was caught. */
  recall: number
  /** Of the real non-spam, the share that was wrongly flagged. */
  falseAlarmRate: number
}

export function metricsOf(c: Confusion): Metrics {
  const flagged = c.tp + c.fp
  const spam = c.tp + c.fn
  const fine = c.fp + c.tn
  return {
    accuracy: (c.tp + c.tn) / (spam + fine),
    precision: flagged === 0 ? null : c.tp / flagged,
    recall: spam === 0 ? 0 : c.tp / spam,
    falseAlarmRate: fine === 0 ? 0 : c.fp / fine,
  }
}

export type RocPoint = { threshold: number; fpr: number; tpr: number }

/** ROC curve: sweep the threshold from above every score to below every score. */
export function rocCurve(emails: readonly Email[]): { points: RocPoint[]; auc: number } {
  const thresholds = [...new Set(emails.map((e) => e.score))].sort((a, b) => b - a)
  const points: RocPoint[] = [{ threshold: Infinity, fpr: 0, tpr: 0 }]
  for (const threshold of thresholds) {
    const m = metricsOf(confusionAt(emails, threshold))
    points.push({ threshold, fpr: m.falseAlarmRate, tpr: m.recall })
  }
  let auc = 0
  for (let i = 1; i < points.length; i++) {
    auc += ((points[i].fpr - points[i - 1].fpr) * (points[i].tpr + points[i - 1].tpr)) / 2
  }
  return { points, auc }
}

/** Probability that a random spam email scores higher than a random fine email. Equals the AUC. */
export function rankingProbability(emails: readonly Email[]): number {
  const spam = emails.filter((e) => e.spam)
  const fine = emails.filter((e) => !e.spam)
  let wins = 0
  for (const s of spam) for (const f of fine) wins += s.score > f.score ? 1 : s.score === f.score ? 0.5 : 0
  return wins / (spam.length * fine.length)
}
