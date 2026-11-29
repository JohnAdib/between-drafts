import { useMemo } from "react"

import {
  type ChangeCounts,
  collapseUnchanged,
  countChanges,
  type DiffRow,
  describeMoves,
  diffDocuments,
  type MoveInfo,
  TooLargeError,
} from "@/diff"

interface DocumentDiff {
  rows: DiffRow[]
  counts: ChangeCounts
  moves: Map<number, MoveInfo>
  tooLargeMessage: string | null
}

export function useDocumentDiff(
  original: string,
  revised: string
): DocumentDiff {
  return useMemo(() => {
    try {
      const diffs = diffDocuments(original, revised)
      return {
        rows: collapseUnchanged(diffs),
        counts: countChanges(diffs),
        moves: describeMoves(diffs),
        tooLargeMessage: null,
      }
    } catch (error) {
      if (!(error instanceof TooLargeError)) throw error
      return {
        rows: [],
        counts: countChanges([]),
        moves: new Map(),
        tooLargeMessage: error.message,
      }
    }
  }, [original, revised])
}
