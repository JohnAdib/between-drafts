import { describe, expect, it } from "vitest"

import { diffDocuments } from "./diff-documents"
import type { SectionDiff, Segment } from "./model"
import { parseSections } from "./parse"
import { collapseUnchanged } from "./summary"

const doc = (...sections: [title: string, body?: string][]) =>
  sections.map(([title, body = ""]) => `# ${title}\n${body}`).join("\n\n")

const rebuild = (segments: Segment[], skip: "insert" | "delete") =>
  segments
    .filter((segment) => segment.op !== skip)
    .map((segment) => segment.text)
    .join("")

function expectNothingLost(
  diffs: SectionDiff[],
  original: string,
  revised: string
) {
  const stillAtItsOldPlace = diffs.filter((diff) => diff.status !== "movedTo")
  expect(stillAtItsOldPlace.flatMap((diff) => diff.before ?? [])).toEqual(
    parseSections(original)
  )
  expect(diffs.flatMap((diff) => diff.after ?? [])).toEqual(
    parseSections(revised)
  )
  for (const { before, after, segments } of diffs) {
    if (segments.length === 0) continue
    expect(rebuild(segments, "insert")).toBe(before?.body)
    expect(rebuild(segments, "delete")).toBe(after?.body)
  }
}

describe("diffDocuments", () => {
  it("parses both documents, pairs their sections in order and links the one that moved", () => {
    const first = "The first clause of the agreement stays."
    const second = "The second clause has its own words."
    const third = "The third clause is about something else."
    const original = doc(["A", first], ["B", second], ["C", third])
    const revised = doc(["C", third], ["A", first], ["B", second])
    const diffs = diffDocuments(original, revised)

    expect(diffs.map((diff) => diff.status)).toEqual([
      "movedTo",
      "unchanged",
      "unchanged",
      "movedFrom",
    ])
    expectNothingLost(diffs, original, revised)
  })

  it("reports an edited section as modified, with the changed words", () => {
    const [diff] = diffDocuments(
      "# A\npay in thirty days",
      "# A\npay in sixty days"
    )
    expect(diff).toMatchObject({
      status: "modified",
      segments: [
        { op: "equal", text: "pay in " },
        { op: "delete", text: "thirty" },
        { op: "insert", text: "sixty" },
        { op: "equal", text: " days" },
      ],
    })
  })

  it("returns nothing for two empty documents", () => {
    expect(diffDocuments("", "")).toEqual([])
  })
})

describe("diffDocuments: the record of one section", () => {
  const stays = "This clause reads the same in both drafts."
  const moves = "This clause goes from the top to the bottom."
  const original = doc(
    ["Moved", moves],
    ["Same", stays],
    ["Edited", "old words"],
    ["Gone", "g"]
  )
  const revised = doc(
    ["Same", stays],
    ["Edited", "new words"],
    ["Fresh", "f"],
    ["Moved", moves]
  )
  const diffs = diffDocuments(original, revised)

  it("has the same five fields for every status, with before, after and moveId set as the status says", () => {
    const filled = diffs.map((diff) => [
      diff.status,
      diff.before?.title ?? null,
      diff.after?.title ?? null,
      diff.segments.length > 0 ? "compared" : "not compared",
      diff.moveId,
    ])
    expect(filled).toEqual([
      ["movedFrom", "Moved", null, "not compared", 0],
      ["unchanged", "Same", "Same", "not compared", null],
      ["modified", "Edited", "Edited", "compared", null],
      ["removed", "Gone", null, "not compared", null],
      ["added", null, "Fresh", "not compared", null],
      ["movedTo", "Moved", "Moved", "compared", 0],
    ])
    for (const diff of diffs) {
      expect(Object.keys(diff)).toEqual([
        "status",
        "before",
        "after",
        "segments",
        "moveId",
      ])
    }
  })

  it("is the same after being stored as JSON and read back", () => {
    expect(JSON.parse(JSON.stringify(diffs))).toEqual(diffs)
  })

  it("loses nothing from either document", () => {
    expectNothingLost(diffs, original, revised)
  })
})

describe("diffDocuments: the example from the spec", () => {
  const original = `# Header That Has Updated Content

Suggested edits to the tracked doc go here, showcasing what changes we are applying with inline editing TBD

# Header That Remains Unchanged

Content of an unchanged section.

# Also Unchanged Header

Unchanged content of unchanged header.

# Deleted Header

Sometimes it can be deletion.
`
  const revised = `# Header That Has Updated Content

Suggested changes to the redlined document go here, showcasing what changes we are applying with web UI

# New Header

Sometimes it is multiple paragraph insertion.

This paragraph has been inserted, nothing was removed.

# Header That Remains Unchanged

Content of an unchanged section.

# Also Unchanged Header

Unchanged content of unchanged header.
`
  const diffs = diffDocuments(original, revised)
  const rows = collapseUnchanged(diffs)

  it("produces four rows: modified, added, two sections folded, removed", () => {
    expect(rows.map((row) => row.status)).toEqual([
      "modified",
      "added",
      "collapsed",
      "removed",
    ])
  })

  it("shows the three replaced phrases of the first section and nothing else", () => {
    expect(rows[0]).toMatchObject({
      before: { title: "Header That Has Updated Content" },
      segments: [
        { op: "equal", text: "Suggested " },
        { op: "delete", text: "edits" },
        { op: "insert", text: "changes" },
        { op: "equal", text: " to the " },
        { op: "delete", text: "tracked doc" },
        { op: "insert", text: "redlined document" },
        {
          op: "equal",
          text: " go here, showcasing what changes we are applying with ",
        },
        { op: "delete", text: "inline editing TBD" },
        { op: "insert", text: "web UI" },
      ],
    })
  })

  it("keeps the blank line between the two paragraphs of the added section", () => {
    expect(rows[1]).toMatchObject({
      before: null,
      after: {
        title: "New Header",
        body: "Sometimes it is multiple paragraph insertion.\n\nThis paragraph has been inserted, nothing was removed.",
      },
    })
  })

  it("folds the two unchanged sections into one row that still holds both", () => {
    expect(rows[2]).toEqual({
      status: "collapsed",
      sections: [
        {
          level: 1,
          title: "Header That Remains Unchanged",
          body: "Content of an unchanged section.",
        },
        {
          level: 1,
          title: "Also Unchanged Header",
          body: "Unchanged content of unchanged header.",
        },
      ],
    })
  })

  it("ends with the deleted section and its original text", () => {
    expect(rows[3]).toMatchObject({
      before: {
        title: "Deleted Header",
        body: "Sometimes it can be deletion.",
      },
      after: null,
    })
  })

  it("loses nothing from either document", () => {
    expectNothingLost(diffs, original, revised)
  })
})
