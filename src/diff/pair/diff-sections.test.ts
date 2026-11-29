import { describe, expect, it } from "vitest"
import type { Section, SectionDiff } from "@/diff/model"
import { parseSections } from "@/diff/parse"
import { bodyEvidence } from "@/diff/similarity"
import { countWords } from "@/diff/words"
import { diffSections, MAX_SECTIONS, TooLargeError } from "./diff-sections"

const section = (title: string, body = "", level = 1): Section => ({
  level,
  title,
  body,
})

const doc = (...sections: [title: string, body?: string][]) =>
  sections.map(([title, body = ""]) => `# ${title}\n${body}`).join("\n\n")

const unchanged = (kept: Section): SectionDiff => ({
  status: "unchanged",
  before: kept,
  after: kept,
  segments: [],
  moveId: null,
})

const added = (after: Section): SectionDiff => ({
  status: "added",
  before: null,
  after,
  segments: [],
  moveId: null,
})

const removed = (before: Section): SectionDiff => ({
  status: "removed",
  before,
  after: null,
  segments: [],
  moveId: null,
})

const statuses = (diffs: SectionDiff[]) => diffs.map((diff) => diff.status)

const compare = (before: string, after: string) => {
  const diffs = diffSections(parseSections(before), parseSections(after))
  expect(diffs.flatMap((diff) => diff.before ?? [])).toEqual(
    parseSections(before)
  )
  expect(diffs.flatMap((diff) => diff.after ?? [])).toEqual(
    parseSections(after)
  )
  return diffs
}

describe("diffSections: one section on each side", () => {
  it("reports the same heading with the same body as unchanged", () => {
    expect(compare(doc(["A", "text"]), doc(["A", "text"]))).toEqual([
      unchanged(section("A", "text")),
    ])
  })

  it("reports the same heading with a different body as modified, with the word changes", () => {
    expect(
      compare(doc(["A", "Give 14 days."]), doc(["A", "Give 30 days."]))
    ).toEqual([
      {
        status: "modified",
        before: section("A", "Give 14 days."),
        after: section("A", "Give 30 days."),
        segments: [
          { op: "equal", text: "Give " },
          { op: "delete", text: "14" },
          { op: "insert", text: "30" },
          { op: "equal", text: " days." },
        ],
        moveId: null,
      },
    ])
  })

  it("reports a section that exists only in the second document as added", () => {
    expect(compare("", doc(["A", "text"]))).toEqual([
      added(section("A", "text")),
    ])
  })

  it("reports a section that exists only in the first document as removed", () => {
    expect(compare(doc(["A", "text"]), "")).toEqual([
      removed(section("A", "text")),
    ])
  })

  it("reports nothing for two empty documents", () => {
    expect(compare("", "")).toEqual([])
  })

  it("reports a different heading over a short body as removed then added", () => {
    expect(
      statuses(compare(doc(["Old", "same"]), doc(["New", "same"])))
    ).toEqual(["removed", "added"])
  })

  it("reports the same title at a different level over a short body as removed then added", () => {
    expect(statuses(compare("# A\nsame", "## A\nsame"))).toEqual([
      "removed",
      "added",
    ])
  })

  it("compares titles as typed: the same title in another letter case over a short body is removed then added", () => {
    expect(statuses(compare("# Fees\nsame", "# fees\nsame"))).toEqual([
      "removed",
      "added",
    ])
  })
})

describe("diffSections: order", () => {
  it("keeps every later section paired when a section is inserted at the top", () => {
    const before = doc(["A", "a"], ["B", "b"], ["C", "c"])
    const after = doc(["New", "n"], ["A", "a"], ["B", "b"], ["C", "c"])
    expect(statuses(compare(before, after))).toEqual([
      "added",
      "unchanged",
      "unchanged",
      "unchanged",
    ])
  })

  it("lists removed sections before added sections between the same neighbours", () => {
    const before = doc(["A", "a"], ["Old", "o"], ["Z", "z"])
    const after = doc(["A", "a"], ["New", "n"], ["Z", "z"])
    expect(statuses(compare(before, after))).toEqual([
      "unchanged",
      "removed",
      "added",
      "unchanged",
    ])
  })

  it("pairs text before the first heading on both sides", () => {
    expect(statuses(compare("intro\n# A\na", "new intro\n# A\na"))).toEqual([
      "modified",
      "unchanged",
    ])
  })
})

describe("diffSections: repeated headings", () => {
  it("pairs the identical body and removes the other when one of two same-titled sections is deleted", () => {
    const diffs = compare(doc(["A", "old"], ["A", "keep"]), doc(["A", "keep"]))
    expect(diffs).toEqual([
      removed(section("A", "old")),
      unchanged(section("A", "keep")),
    ])
  })

  it("adds the new section and keeps both originals when a same-titled section is inserted at the top", () => {
    const before = doc(["Notes", "first"], ["Notes", "second"])
    const after = doc(
      ["Notes", "brand new"],
      ["Notes", "first"],
      ["Notes", "second"]
    )
    expect(statuses(compare(before, after))).toEqual([
      "added",
      "unchanged",
      "unchanged",
    ])
  })

  it("keeps the identical body paired when a same-titled list loses its first item and gains a last one", () => {
    const before = doc(["N", "one"], ["N", "two"])
    const after = doc(["N", "two"], ["N", "three"])
    expect(statuses(compare(before, after))).toEqual([
      "removed",
      "unchanged",
      "added",
    ])
  })

  it("pairs same-titled sections by their text, not by their order, when one is inserted and another dropped", () => {
    const first = "The supplier delivers the goods to the buyer's warehouse."
    const second = "The buyer inspects the goods within five working days."
    const third = "Rejected goods are returned at the supplier's cost."
    const before = doc(["Clause", first], ["Clause", second], ["Clause", third])
    const after = doc(
      ["Clause", "The parties agree the terms that follow."],
      ["Clause", first],
      ["Clause", second.replace("five", "ten")]
    )
    expect(statuses(compare(before, after))).toEqual([
      "added",
      "unchanged",
      "modified",
      "removed",
    ])
  })

  it("still pairs two matching headings rather than one similar body when the others were rewritten", () => {
    const rewritten = "Completely different words appear in this version now."
    const kept = "Either party may end this agreement with written notice."
    const before = doc(
      ["A", "Invoices are due thirty days after the invoice date."],
      ["B", "This agreement covers the delivery of the services."],
      ["C", kept]
    )
    const after = doc(
      ["C", kept.replace("written", "prior written")],
      ["A", rewritten],
      ["B", rewritten]
    )
    expect(statuses(compare(before, after))).toEqual([
      "added",
      "modified",
      "modified",
      "removed",
    ])
  })

  it("pairs the first of two identical candidates in the second document, the same way on every run", () => {
    const before = doc(["N", "same"])
    const after = doc(["N", "same"], ["N", "same"])
    for (let run = 0; run < 3; run++) {
      expect(statuses(compare(before, after))).toEqual(["unchanged", "added"])
    }
  })
})

describe("diffSections: renamed headings", () => {
  const body = "Invoices are due thirty days after the invoice date."

  it("reports an edited heading over the same body as one modified section with no word changes", () => {
    expect(
      compare(doc(["Payment", body]), doc(["Payment terms", body]))
    ).toEqual([
      {
        status: "modified",
        before: section("Payment", body),
        after: section("Payment terms", body),
        segments: [{ op: "equal", text: body }],
        moveId: null,
      },
    ])
  })

  it("reports an edited heading over a lightly edited body as one modified section", () => {
    const edited = body.replace("thirty", "sixty")
    const diffs = compare(
      doc(["Payment", body]),
      doc(["Payment terms", edited])
    )
    expect(statuses(diffs)).toEqual(["modified"])
  })

  it("reports an edited heading over unrelated text as removed then added", () => {
    const unrelated = "Either party may end this agreement with written notice."
    expect(
      statuses(compare(doc(["Payment", body]), doc(["Termination", unrelated])))
    ).toEqual(["removed", "added"])
  })

  it("does not pair different headings over the same three-word body", () => {
    expect(
      statuses(
        compare(
          doc(["Pricing", "To be decided"]),
          doc(["Timeline", "To be decided"])
        )
      )
    ).toEqual(["removed", "added"])
  })

  it("reports a changed heading level over the same body as modified, keeping both levels", () => {
    expect(compare(`# Payment\n${body}`, `## Payment\n${body}`)).toMatchObject([
      { status: "modified", before: { level: 1 }, after: { level: 2 } },
    ])
  })

  it("does not call a section renamed while its old heading is still in the document", () => {
    const other = "Either party may end this agreement with written notice."
    const diffs = compare(
      doc(["Payment", body]),
      doc(["Fees", body], ["Payment", other])
    )
    expect(diffs).toMatchObject([
      { status: "added", after: { title: "Fees" } },
      {
        status: "modified",
        before: { title: "Payment" },
        after: { title: "Payment" },
      },
    ])
  })

  it("keeps a rename and a repeated heading both paired when they compete", () => {
    const other = "Either party may end this agreement with written notice."
    const diffs = compare(
      doc(["Note", body], ["Note", other]),
      doc(["Remark", body], ["Note", other])
    )
    expect(statuses(diffs)).toEqual(["modified", "unchanged"])
  })
})

describe("diffSections: body similarity", () => {
  it("pairs the more similar body when two same-titled sections compete for one", () => {
    const original = "Invoices are due thirty days after the invoice date."
    const diffs = compare(
      doc(["Note", original]),
      doc(
        ["Note", "Either party may end this agreement with written notice."],
        ["Note", original.replace("thirty", "sixty")]
      )
    )
    expect(statuses(diffs)).toEqual(["added", "modified"])
  })

  it("reports the same words in a different order as modified, not unchanged", () => {
    expect(
      statuses(
        compare(
          doc(["A", "buyer shall pay seller"]),
          doc(["A", "seller shall pay buyer"])
        )
      )
    ).toEqual(["modified"])
  })
})

describe("diffSections: size guard", () => {
  const sections = (count: number) =>
    Array.from({ length: count }, (_, i) => section(`S${i}`))

  it("refuses more sections than the limit when they are split between the drafts, before building a table", () => {
    const half = MAX_SECTIONS / 2 + 1
    expect(() => diffSections(sections(half), sections(half))).toThrow(
      TooLargeError
    )
  })

  it("refuses more sections than the limit when one draft has them all: no table, but as many cards", () => {
    expect(() => diffSections([], sections(MAX_SECTIONS + 1))).toThrow(
      TooLargeError
    )
  })

  it("compares exactly as many sections as the limit", () => {
    expect(diffSections([], sections(MAX_SECTIONS))).toHaveLength(MAX_SECTIONS)
  })
})

describe("diffSections: best possible pairing", () => {
  const sameHeading = (a: Section, b: Section) =>
    a.level === b.level && a.title === b.title
  const words = (s: Section) => countWords(s.body)

  const headingOf = (s: Section) => `${s.level} ${s.title}`
  const countOf = (values: string[], value: string) =>
    values.filter((other) => other === value).length

  function rulesFor(before: Section[], after: Section[]) {
    const headings = {
      before: before.map(headingOf),
      after: after.map(headingOf),
    }
    const bodies = {
      before: before.map((s) => s.body),
      after: after.map((s) => s.body),
    }

    const mayBeRename = (a: Section, b: Section) =>
      countOf(headings.before, headingOf(a)) >
        countOf(headings.after, headingOf(a)) &&
      countOf(headings.after, headingOf(b)) >
        countOf(headings.before, headingOf(b)) &&
      countOf(bodies.before, a.body) === 1 &&
      countOf(bodies.after, b.body) === 1

    function worth(a: Section, b: Section): number {
      const sameBody = a.body === b.body
      const alike = Math.min(bodyEvidence(words(a), words(b)), 999)
      if (sameHeading(a, b)) return 999 + (sameBody ? 1000 : alike)
      if (!mayBeRename(a, b)) return 0
      return sameBody && alike > 0 ? 1000 : alike
    }

    function best(restOfBefore: Section[], restOfAfter: Section[]): number {
      if (restOfBefore.length === 0 || restOfAfter.length === 0) return 0
      const [a, ...laterBefore] = restOfBefore
      const [b, ...laterAfter] = restOfAfter
      const pair = worth(a, b)
      return Math.max(
        best(laterBefore, restOfAfter),
        best(restOfBefore, laterAfter),
        pair > 0 ? pair + best(laterBefore, laterAfter) : 0
      )
    }

    const scoreOf = (diffs: SectionDiff[]) =>
      diffs.reduce(
        (total, d) =>
          d.before && d.after ? total + worth(d.before, d.after) : total,
        0
      )

    return { bestPossible: best(before, after), scoreOf }
  }

  const kinds = ["A", "B"].flatMap((title) =>
    ["alpha beta gamma delta", "alpha beta gamma epsilon"].map((body) =>
      section(title, body)
    )
  )
  const documents: Section[][] = [[]]
  for (let length = 1; length <= 3; length++) {
    for (const shorter of documents.filter((d) => d.length === length - 1)) {
      for (const kind of kinds) documents.push([...shorter, kind])
    }
  }

  it("matches an exhaustive search on every pair of documents of up to 3 sections", () => {
    expect(documents).toHaveLength(85)
    for (const before of documents) {
      for (const after of documents) {
        const { bestPossible, scoreOf } = rulesFor(before, after)
        expect(scoreOf(diffSections(before, after))).toBe(bestPossible)
      }
    }
  })
})

describe("diffSections: choosing between same-titled candidates", () => {
  it("pairs the first of two identical candidates in the first document and removes the other", () => {
    const before = doc(["N", "same"], ["N", "same"])
    const after = doc(["N", "same"])
    expect(statuses(compare(before, after))).toEqual(["unchanged", "removed"])
  })

  it("keeps the identical body paired when the same words in another order are inserted above it", () => {
    const before = doc(["Payment", "Alice must pay Bob."])
    const after = doc(
      ["Payment", "Bob must pay Alice."],
      ["Payment", "Alice must pay Bob."]
    )
    expect(statuses(compare(before, after))).toEqual(["added", "unchanged"])
  })

  it("pairs the earlier candidate when neither body is similar enough to count, even if the later shares a few words", () => {
    const before = doc([
      "Note",
      "Invoices are due thirty days after the invoice date.",
    ])
    const after = doc(
      ["Note", "Either party may end this agreement with written notice."],
      ["Note", "The invoice is checked by the finance team on receipt."]
    )
    expect(statuses(compare(before, after))).toEqual(["modified", "added"])
  })
})

describe("diffSections: text that proves nothing", () => {
  const placeholder = "To be decided at a later date."

  it("does not call sections renamed when the text they share appears more than once in a document", () => {
    const before = doc(["Pricing", placeholder], ["Timeline", placeholder])
    const after = doc(["Costs", placeholder], ["Schedule", placeholder])
    expect(statuses(compare(before, after))).toEqual([
      "removed",
      "removed",
      "added",
      "added",
    ])
  })

  it("still pairs matching headings over text that appears more than once", () => {
    const before = doc(["Pricing", placeholder], ["Timeline", placeholder])
    const after = doc(["Pricing", placeholder], ["Timeline", placeholder])
    expect(statuses(compare(before, after))).toEqual(["unchanged", "unchanged"])
  })
})
