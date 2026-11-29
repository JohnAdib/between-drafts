export interface Section {
  level: number
  title: string
  body: string
}

type SegmentOp = "equal" | "insert" | "delete"

export interface Segment {
  op: SegmentOp
  text: string
}

type SectionStatus =
  | "unchanged"
  | "modified"
  | "added"
  | "removed"
  | "movedFrom"
  | "movedTo"

export interface SectionDiff {
  status: SectionStatus
  before: Section | null
  after: Section | null
  segments: Segment[]
  moveId: number | null
}
