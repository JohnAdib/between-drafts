import type { SectionDiff } from "@/diff/model"

export interface ChangeCounts {
  modified: number
  added: number
  removed: number
  moved: number
  unchanged: number
}

export function countChanges(diffs: SectionDiff[]): ChangeCounts {
  const counts: ChangeCounts = {
    modified: 0,
    added: 0,
    removed: 0,
    moved: 0,
    unchanged: 0,
  }
  for (const { status } of diffs) {
    if (status === "movedTo") counts.moved++
    else if (status !== "movedFrom") counts[status]++
  }
  return counts
}
