/**
 * Multinomial naive Bayes for two classes (spam / not spam) with Laplace smoothing.
 * Pure functions, no React.
 */

export type NBDocument = { text: string; spam: boolean }

export function tokenize(text: string, stopWords: Set<string> = new Set()) {
  return (text.toLowerCase().match(/[a-z']+/g) ?? []).filter((w) => !stopWords.has(w))
}

export type NBModel = {
  spamDocs: number
  hamDocs: number
  /** Word → how many times it appears in spam / in normal email. */
  spamCounts: Map<string, number>
  hamCounts: Map<string, number>
  spamTotal: number
  hamTotal: number
  vocabulary: string[]
}

export function trainNaiveBayes(docs: NBDocument[], stopWords?: Set<string>): NBModel {
  const spamCounts = new Map<string, number>()
  const hamCounts = new Map<string, number>()
  let spamTotal = 0
  let hamTotal = 0
  for (const doc of docs) {
    for (const word of tokenize(doc.text, stopWords)) {
      const counts = doc.spam ? spamCounts : hamCounts
      counts.set(word, (counts.get(word) ?? 0) + 1)
      if (doc.spam) spamTotal++
      else hamTotal++
    }
  }
  const vocabulary = [...new Set([...spamCounts.keys(), ...hamCounts.keys()])].sort()
  return {
    spamDocs: docs.filter((d) => d.spam).length,
    hamDocs: docs.filter((d) => !d.spam).length,
    spamCounts,
    hamCounts,
    spamTotal,
    hamTotal,
    vocabulary,
  }
}

/** P(word | class) with add-α (Laplace) smoothing. α = 0 means plain counting. */
export function wordProbability(model: NBModel, word: string, spam: boolean, alpha: number) {
  const count = (spam ? model.spamCounts : model.hamCounts).get(word) ?? 0
  const total = spam ? model.spamTotal : model.hamTotal
  const denominator = total + alpha * model.vocabulary.length
  return denominator === 0 ? 0 : (count + alpha) / denominator
}

export type WordEvidence = {
  word: string
  /** False for words the model never saw in training. They are skipped. */
  known: boolean
  pSpam: number
  pHam: number
  /** P(word|spam) / P(word|ham): how many times more likely this word is in spam. Infinity or 0 without smoothing. */
  ratio: number
}

export type NBResult = {
  evidence: WordEvidence[]
  prior: number
  /** P(spam | words), or null when both classes get probability 0 (possible without smoothing). */
  posterior: number | null
}

/**
 * Posterior probability of spam. Works in log space to avoid tiny numbers.
 * prior = P(spam) before reading the words.
 */
export function classify(model: NBModel, tokens: string[], options: { alpha: number; prior: number }): NBResult {
  const vocab = new Set(model.vocabulary)
  const evidence = tokens.map((word): WordEvidence => {
    if (!vocab.has(word)) return { word, known: false, pSpam: 1, pHam: 1, ratio: 1 }
    const pSpam = wordProbability(model, word, true, options.alpha)
    const pHam = wordProbability(model, word, false, options.alpha)
    return { word, known: true, pSpam, pHam, ratio: pHam === 0 ? Infinity : pSpam / pHam }
  })

  let logSpam = Math.log(options.prior)
  let logHam = Math.log(1 - options.prior)
  for (const e of evidence) {
    if (!e.known) continue
    logSpam += Math.log(e.pSpam)
    logHam += Math.log(e.pHam)
  }
  let posterior: number | null
  if (logSpam === -Infinity && logHam === -Infinity) posterior = null
  else if (logSpam === -Infinity) posterior = 0
  else if (logHam === -Infinity) posterior = 1
  else posterior = 1 / (1 + Math.exp(logHam - logSpam))
  return { evidence, prior: options.prior, posterior }
}
