import { sameHeading } from "@/diff/heading"
import type { Section, SectionDiff } from "@/diff/model"
import { diffInline } from "@/diff/words"

import { createPairingScore } from "./pairing-score"

export const MAX_SECTIONS = 4_000

export class TooLargeError extends Error {
  constructor() {
    super("Too many sections to compare here.")
    this.name = "TooLargeError"
  }
}

const PAIR = 0
const REMOVE = 1
const ADD = 2

function paired(before: Section, after: Section): SectionDiff {
  const unchanged = sameHeading(before, after) && before.body === after.body
  return {
    status: unchanged ? "unchanged" : "modified",
    before,
    after,
    segments: unchanged ? [] : diffInline(before.body, after.body),
    moveId: null,
  }
}

const removed = (before: Section): SectionDiff => ({
  status: "removed",
  before,
  after: null,
  segments: [],
  moveId: null,
})

const added = (after: Section): SectionDiff => ({
  status: "added",
  before: null,
  after,
  segments: [],
  moveId: null,
})

export function diffSections(
  before: Section[],
  after: Section[]
): SectionDiff[] {
  const rows = before.length
  const columns = after.length
  if (rows + columns > MAX_SECTIONS) throw new TooLargeError()

  const pairingScore = createPairingScore(before, after)
  const samePlaceTieBreakScale = Math.min(rows, columns) + 1
  const width = columns + 1
  const bestTotal = new Float64Array((rows + 1) * width)
  const choice = new Uint8Array(rows * width)

  for (let i = rows - 1; i >= 0; i--) {
    for (let j = columns - 1; j >= 0; j--) {
      const cell = i * width + j
      const score = pairingScore(i, j)
      const keepsItsPlace = i === j ? 1 : 0
      const restAfterPairing = bestTotal[cell + width + 1]
      const pairedTotal =
        score > 0
          ? score * samePlaceTieBreakScale + keepsItsPlace + restAfterPairing
          : -1
      const removedTotal = bestTotal[cell + width]
      const addedTotal = bestTotal[cell + 1]
      if (pairedTotal >= removedTotal && pairedTotal >= addedTotal) {
        bestTotal[cell] = pairedTotal
        choice[cell] = PAIR
      } else if (removedTotal >= addedTotal) {
        bestTotal[cell] = removedTotal
        choice[cell] = REMOVE
      } else {
        bestTotal[cell] = addedTotal
        choice[cell] = ADD
      }
    }
  }

  const diffs: SectionDiff[] = []
  let i = 0
  let j = 0
  while (i < rows || j < columns) {
    const step =
      i === rows ? ADD : j === columns ? REMOVE : choice[i * width + j]
    if (step === PAIR) diffs.push(paired(before[i++], after[j++]))
    else if (step === REMOVE) diffs.push(removed(before[i++]))
    else diffs.push(added(after[j++]))
  }
  return diffs
}
