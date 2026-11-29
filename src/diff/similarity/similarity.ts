import type { WordCounts } from "@/diff/words"

const IDENTICAL_WORDS = 1000
const SIMILAR_FROM = 600
const FEWEST_WORDS_TO_JUDGE = 4

function sharedWords(a: WordCounts, b: WordCounts): number {
  let shared = 0
  for (const [word, count] of a.counts) {
    shared += Math.min(count, b.counts.get(word) ?? 0)
  }
  return shared
}

export function similarity(a: WordCounts, b: WordCounts): number {
  if (a.total === 0 || b.total === 0) return 0
  const wordsInBoth = a.total + b.total
  return Math.round((2 * IDENTICAL_WORDS * sharedWords(a, b)) / wordsInBoth)
}

export function bodyEvidence(a: WordCounts, b: WordCounts): number {
  const tooShortToJudge =
    a.total < FEWEST_WORDS_TO_JUDGE || b.total < FEWEST_WORDS_TO_JUDGE
  if (tooShortToJudge) return 0

  const wordsInBoth = a.total + b.total
  const belowThresholdBeforeRounding =
    2 * IDENTICAL_WORDS * sharedWords(a, b) < SIMILAR_FROM * wordsInBoth
  if (belowThresholdBeforeRounding) return 0

  return similarity(a, b)
}
