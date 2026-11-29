import { headingKey } from "@/diff/heading"
import type { Section, SectionDiff } from "@/diff/model"
import { bodyEvidence } from "@/diff/similarity"
import { countWords, diffInline, type WordCounts } from "@/diff/words"

interface Leftover {
  index: number
  section: Section
  words: WordCounts
}

interface MoveLink {
  from: Leftover
  to: Leftover
  strength: number
}

const IDENTICAL_BODY_STRENGTH = 1001

const leftover = (index: number, section: Section): Leftover => ({
  index,
  section,
  words: countWords(section.body),
})

function linkStrength(from: Leftover, to: Leftover): number {
  if (from.section.body === to.section.body) return IDENTICAL_BODY_STRENGTH
  return bodyEvidence(from.words, to.words)
}

const strongestThenEarliest = (a: MoveLink, b: MoveLink) =>
  b.strength - a.strength ||
  a.from.index - b.from.index ||
  a.to.index - b.to.index

const firstEnd = (move: MoveLink) => Math.min(move.from.index, move.to.index)

export function detectMoves(diffs: SectionDiff[]): SectionDiff[] {
  const addedByHeading = new Map<string, Leftover[]>()
  diffs.forEach((diff, index) => {
    if (diff.status !== "added" || !diff.after) return
    const key = headingKey(diff.after)
    const sameHeadingAdded = addedByHeading.get(key) ?? []
    sameHeadingAdded.push(leftover(index, diff.after))
    addedByHeading.set(key, sameHeadingAdded)
  })

  const links: MoveLink[] = []
  diffs.forEach((diff, index) => {
    if (diff.status !== "removed" || !diff.before) return
    const from = leftover(index, diff.before)
    for (const to of addedByHeading.get(headingKey(diff.before)) ?? []) {
      const strength = linkStrength(from, to)
      if (strength > 0) links.push({ from, to, strength })
    }
  })

  const taken = new Set<number>()
  const moves = links.sort(strongestThenEarliest).filter(({ from, to }) => {
    if (taken.has(from.index) || taken.has(to.index)) return false
    taken.add(from.index).add(to.index)
    return true
  })

  const result = [...diffs]
  moves
    .sort((a, b) => firstEnd(a) - firstEnd(b))
    .forEach(({ from, to }, moveId) => {
      result[from.index] = {
        status: "movedFrom",
        before: from.section,
        after: null,
        segments: [],
        moveId,
      }
      result[to.index] = {
        status: "movedTo",
        before: from.section,
        after: to.section,
        segments: diffInline(from.section.body, to.section.body),
        moveId,
      }
    })
  return result
}
