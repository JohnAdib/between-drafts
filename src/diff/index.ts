export { diffDocuments } from "./diff-documents"
export { sameHeading } from "./heading"
export type { Section, SectionDiff, Segment } from "./model"
export { describeMoves, type MoveDirection, type MoveInfo } from "./moves"
export { TooLargeError } from "./pair"
export { parseSections } from "./parse"
export {
  type ChangeCounts,
  collapseUnchanged,
  countChanges,
  type DiffRow,
} from "./summary"
