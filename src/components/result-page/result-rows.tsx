import { SectionCard } from "@/components/section-card"
import type { DiffRow, MoveInfo } from "@/diff"
import { UnchangedRun } from "./unchanged-run"

const STAGGER_MS = 60
const LAST_STAGGERED_ROW = 8

const arrivalDelay = (position: number) => ({
  animationDelay: `${Math.min(position, LAST_STAGGERED_ROW) * STAGGER_MS}ms`,
})

interface ResultRowsProps {
  rows: DiffRow[]
  moves: Map<number, MoveInfo>
  viewedRows: ReadonlySet<number>
  onViewedChange: (row: number, viewed: boolean) => void
}

export function ResultRows({
  rows,
  moves,
  viewedRows,
  onViewedChange,
}: ResultRowsProps) {
  return (
    <ol className="mt-6 space-y-3 print:mt-4 print:space-y-2">
      {rows.map((row, index) => (
        <li
          key={index}
          className="motion-safe:animate-rise"
          style={arrivalDelay(index + 1)}
        >
          {row.status === "collapsed" ? (
            <UnchangedRun sections={row.sections} />
          ) : (
            <SectionCard
              row={row}
              move={row.moveId === null ? undefined : moves.get(row.moveId)}
              viewed={viewedRows.has(index)}
              onViewedChange={(viewed) => onViewedChange(index, viewed)}
            />
          )}
        </li>
      ))}
    </ol>
  )
}
