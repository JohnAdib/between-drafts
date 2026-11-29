import type { Section, SectionDiff } from "@/diff/model"

export type MoveDirection = "up" | "down"

export interface MoveInfo {
  direction: MoveDirection
  edited: boolean
  previousInOriginal: Section | null
  previousInRevised: Section | null
}

export function describeMoves(diffs: SectionDiff[]): Map<number, MoveInfo> {
  const moves = new Map<number, MoveInfo>()
  let previousInOriginal: Section | null = null
  let previousInRevised: Section | null = null

  const moveSeenFirstAs = (moveId: number, direction: MoveDirection) => {
    let info = moves.get(moveId)
    if (!info) {
      info = {
        direction,
        edited: false,
        previousInOriginal: null,
        previousInRevised: null,
      }
      moves.set(moveId, info)
    }
    return info
  }

  for (const { status, before, after, segments, moveId } of diffs) {
    if (status === "movedFrom" && moveId !== null) {
      moveSeenFirstAs(moveId, "down").previousInOriginal = previousInOriginal
    }
    if (status === "movedTo" && moveId !== null) {
      const info = moveSeenFirstAs(moveId, "up")
      info.previousInRevised = previousInRevised
      info.edited = segments.some((segment) => segment.op !== "equal")
    }
    const standsInOriginalHere = status !== "movedTo"
    if (standsInOriginalHere) previousInOriginal = before ?? previousInOriginal
    previousInRevised = after ?? previousInRevised
  }
  return moves
}
