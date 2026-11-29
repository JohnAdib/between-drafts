import { CHANGE_STYLES, type ChangeKind } from "@/components/change-styles"
import { Badge } from "@/components/ui/badge"
import type { ChangeCounts } from "@/diff"

const KINDS_OF_CHANGE: ChangeKind[] = ["modified", "added", "removed", "moved"]

interface ResultSummaryProps {
  counts: ChangeCounts
}

export function ResultSummary({ counts }: ResultSummaryProps) {
  const changed = KINDS_OF_CHANGE.filter((kind) => counts[kind] > 0)
  if (changed.length === 0) {
    return <p className="mt-1 text-muted-foreground">No differences</p>
  }
  const shown: ChangeKind[] =
    counts.unchanged > 0 ? [...changed, "unchanged"] : changed
  return (
    <ul className="mt-2 flex flex-wrap gap-1.5">
      {shown.map((kind) => (
        <li key={kind}>
          <Badge className={CHANGE_STYLES[kind].badge}>
            {counts[kind]} {CHANGE_STYLES[kind].label.toLowerCase()}
          </Badge>
        </li>
      ))}
    </ul>
  )
}
