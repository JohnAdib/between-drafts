import type { Section, SectionDiff } from "@/diff/model"

interface CollapsedSections {
  status: "collapsed"
  sections: Section[]
}

export type DiffRow = SectionDiff | CollapsedSections

export function collapseUnchanged(diffs: SectionDiff[]): DiffRow[] {
  const rows: DiffRow[] = []
  for (const diff of diffs) {
    const last = rows.at(-1)
    if (diff.status !== "unchanged" || !diff.after) rows.push(diff)
    else if (last?.status === "collapsed") last.sections.push(diff.after)
    else rows.push({ status: "collapsed", sections: [diff.after] })
  }
  return rows
}
