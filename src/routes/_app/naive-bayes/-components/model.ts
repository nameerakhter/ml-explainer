import { EMAILS, STOP_WORDS } from '@/lib/ml/datasets/emails'
import { tokenize, trainNaiveBayes } from '@/lib/ml/naive-bayes'

export const MODEL = trainNaiveBayes(EMAILS, STOP_WORDS)
export const DATA_PRIOR = MODEL.spamDocs / (MODEL.spamDocs + MODEL.hamDocs)

export function tokens(text: string) {
  return tokenize(text, STOP_WORDS)
}

/** Vocabulary sorted from most spam-like to most normal-like (smoothed ratio). */
export const WORDS_BY_SPAMMINESS = [...MODEL.vocabulary].sort((a, b) => {
  const score = (w: string) =>
    ((MODEL.spamCounts.get(w) ?? 0) + 1) / (MODEL.spamTotal + MODEL.vocabulary.length) /
    (((MODEL.hamCounts.get(w) ?? 0) + 1) / (MODEL.hamTotal + MODEL.vocabulary.length))
  return score(b) - score(a)
})
