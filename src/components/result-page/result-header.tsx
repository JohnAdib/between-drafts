import type { ChangeCounts } from "@/diff"
import { ResultSummary } from "./result-summary"
import { ViewedProgress } from "./viewed-progress"

interface ResultHeaderProps {
  counts: ChangeCounts | null
  changeCount: number
  viewedCount: number
  originalFileName: string | null
  revisedFileName: string | null
}

export function ResultHeader({
  counts,
  changeCount,
  viewedCount,
  originalFileName,
  revisedFileName,
}: ResultHeaderProps) {
  const cameFromFiles = originalFileName !== null || revisedFileName !== null
  const printedOn = new Date().toLocaleDateString(undefined, {
    dateStyle: "long",
  })
  return (
    <div className="motion-safe:animate-rise">
      <p className="mb-2 hidden text-xs text-muted-foreground print:block">
        Between Drafts
        {cameFromFiles &&
          ` · ${originalFileName ?? "the original draft"} compared with ${revisedFileName ?? "the revised draft"}`}
        {" · "}
        {printedOn}
      </p>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 select-none">
        <div>
          <h1
            id="diffs-heading"
            className="text-2xl font-semibold tracking-tight"
          >
            Diffs
          </h1>
          {counts && <ResultSummary counts={counts} />}
        </div>
        {changeCount > 0 && (
          <ViewedProgress viewed={viewedCount} total={changeCount} />
        )}
      </div>
    </div>
  )
}
