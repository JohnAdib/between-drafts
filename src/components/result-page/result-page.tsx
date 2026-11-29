import { useState } from "react"

import type { Draft } from "@/drafts"
import { useDocumentDiff } from "@/hooks"

import { IdenticalDrafts } from "./identical-drafts"
import { ResultHeader } from "./result-header"
import { ResultRows } from "./result-rows"
import { TooLargeNotice } from "./too-large-notice"

interface ResultPageProps {
  original: Draft
  revised: Draft
}

export function ResultPage({ original, revised }: ResultPageProps) {
  const diff = useDocumentDiff(original.text, revised.text)
  const [viewedRows, setViewedRows] = useState<ReadonlySet<number>>(new Set())
  const { modified, added, removed, moved } = diff.counts
  const changeCount = modified + added + removed + moved
  const [firstRow] = diff.rows
  const identicalSections =
    changeCount === 0 && firstRow?.status === "collapsed"
      ? firstRow.sections
      : null

  const markRowViewed = (row: number, viewed: boolean) =>
    setViewedRows((current) => {
      const next = new Set(current)
      if (viewed) next.add(row)
      else next.delete(row)
      return next
    })

  return (
    <section aria-labelledby="diffs-heading">
      <ResultHeader
        counts={diff.tooLargeMessage ? null : diff.counts}
        changeCount={changeCount}
        viewedCount={viewedRows.size}
        originalFileName={original.fileName}
        revisedFileName={revised.fileName}
      />
      {diff.tooLargeMessage && (
        <TooLargeNotice message={diff.tooLargeMessage} />
      )}
      {identicalSections && <IdenticalDrafts sections={identicalSections} />}
      {!diff.tooLargeMessage && !identicalSections && (
        <ResultRows
          rows={diff.rows}
          moves={diff.moves}
          viewedRows={viewedRows}
          onViewedChange={markRowViewed}
        />
      )}
    </section>
  )
}
