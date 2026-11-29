import type { SectionDiff } from "./model"
import { detectMoves } from "./moves"
import { diffSections } from "./pair"
import { parseSections } from "./parse"

export function diffDocuments(
  original: string,
  revised: string
): SectionDiff[] {
  const sectionsInOrder = diffSections(
    parseSections(original),
    parseSections(revised)
  )
  return detectMoves(sectionsInOrder)
}
