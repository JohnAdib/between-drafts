import { headingKey, sameHeading } from "@/diff/heading"
import type { Section } from "@/diff/model"
import { bodyEvidence } from "@/diff/similarity"
import { countWords } from "@/diff/words"

const IDENTICAL_BODY_SCORE = 1000
const MATCHING_HEADING_SCORE = 999
const CANNOT_BE_PAIRED = 0

function countBy<T>(items: T[], keyOf: (item: T) => string) {
  const count = new Map<string, number>()
  for (const item of items) {
    const key = keyOf(item)
    count.set(key, (count.get(key) ?? 0) + 1)
  }
  return count
}

const bodyOf = (section: Section) => section.body

export function createPairingScore(before: Section[], after: Section[]) {
  const wordsBefore = before.map((section) => countWords(section.body))
  const wordsAfter = after.map((section) => countWords(section.body))
  const headingsBefore = countBy(before, headingKey)
  const headingsAfter = countBy(after, headingKey)
  const bodiesBefore = countBy(before, bodyOf)
  const bodiesAfter = countBy(after, bodyOf)
  const occurrences = (count: Map<string, number>, key: string) =>
    count.get(key) ?? 0

  const headingLostASection = (section: Section) =>
    occurrences(headingsBefore, headingKey(section)) >
    occurrences(headingsAfter, headingKey(section))
  const headingGainedASection = (section: Section) =>
    occurrences(headingsAfter, headingKey(section)) >
    occurrences(headingsBefore, headingKey(section))

  const mayBeRenamedFrom = before.map(
    (section) =>
      headingLostASection(section) &&
      occurrences(bodiesBefore, section.body) === 1
  )
  const mayBeRenamedTo = after.map(
    (section) =>
      headingGainedASection(section) &&
      occurrences(bodiesAfter, section.body) === 1
  )

  return function pairingScore(i: number, j: number): number {
    const identicalBody = before[i].body === after[j].body
    const similarBodyScore = Math.min(
      bodyEvidence(wordsBefore[i], wordsAfter[j]),
      IDENTICAL_BODY_SCORE - 1
    )
    if (sameHeading(before[i], after[j])) {
      const bodyScore = identicalBody ? IDENTICAL_BODY_SCORE : similarBodyScore
      return MATCHING_HEADING_SCORE + bodyScore
    }
    if (!mayBeRenamedFrom[i] || !mayBeRenamedTo[j]) return CANNOT_BE_PAIRED
    const identicalAndLongEnough = identicalBody && similarBodyScore > 0
    return identicalAndLongEnough ? IDENTICAL_BODY_SCORE : similarBodyScore
  }
}
