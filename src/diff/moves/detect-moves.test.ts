import { describe, expect, it } from "vitest"
import { diffDocuments } from "@/diff"
import type { Section, SectionDiff } from "@/diff/model"
import { parseSections } from "@/diff/parse"

const section = (title: string, body = "", level = 1): Section => ({
  level,
  title,
  body,
})

const doc = (...sections: [title: string, body?: string][]) =>
  sections.map(([title, body = ""]) => `# ${title}\n${body}`).join("\n\n")

const statuses = (diffs: SectionDiff[]) => diffs.map((diff) => diff.status)

function expectNothingLost(
  diffs: SectionDiff[],
  before: string,
  after: string
) {
  const stillAtItsOldPlace = diffs.filter((d) => d.status !== "movedTo")
  expect(stillAtItsOldPlace.flatMap((d) => d.before ?? [])).toEqual(
    parseSections(before)
  )
  expect(diffs.flatMap((d) => d.after ?? [])).toEqual(parseSections(after))
}

const compare = (before: string, after: string) => {
  const diffs = diffDocuments(before, after)
  expectNothingLost(diffs, before, after)
  expectEveryMoveHasTwoEnds(diffs)
  return diffs
}

function expectEveryMoveHasTwoEnds(diffs: SectionDiff[]) {
  const ends = (status: "movedFrom" | "movedTo") =>
    diffs.flatMap((d) => (d.status === status ? [d.moveId] : [])).sort()
  expect(ends("movedFrom")).toEqual(ends("movedTo"))
  expect(new Set(ends("movedTo")).size).toBe(ends("movedTo").length)
}

const long = {
  scope: "This agreement covers the delivery of the services.",
  payment: "Invoices are due thirty days after the invoice date.",
  term: "Either party may end this agreement with written notice.",
}

describe("detectMoves", () => {
  it("reports two swapped sections as one staying in place and the other moving past it", () => {
    const before = doc(["Scope", long.scope], ["Payment", long.payment])
    const after = doc(["Payment", long.payment], ["Scope", long.scope])
    expect(compare(before, after)).toEqual([
      {
        status: "movedFrom",
        before: section("Scope", long.scope),
        after: null,
        segments: [],
        moveId: 0,
      },
      {
        status: "unchanged",
        before: section("Payment", long.payment),
        after: section("Payment", long.payment),
        segments: [],
        moveId: null,
      },
      {
        status: "movedTo",
        before: section("Scope", long.scope),
        after: section("Scope", long.scope),
        segments: [{ op: "equal", text: long.scope }],
        moveId: 0,
      },
    ])
  })

  it("puts the new position first when a section moved up", () => {
    const before = doc(["A", long.scope], ["B", long.payment], ["C", long.term])
    const after = doc(["C", long.term], ["A", long.scope], ["B", long.payment])
    expect(statuses(compare(before, after))).toEqual([
      "movedTo",
      "unchanged",
      "unchanged",
      "movedFrom",
    ])
  })

  it("shows the word changes at the new position when a moved section was also edited", () => {
    const edited = long.payment.replace("thirty", "sixty")
    const before = doc(["Payment", long.payment], ["Scope", long.scope])
    const after = doc(["Scope", long.scope], ["Payment", edited])
    const moved = compare(before, after).find((d) => d.status === "movedTo")
    expect(moved).toMatchObject({
      before: { body: long.payment },
      after: { body: edited },
    })
    expect(moved?.segments).toContainEqual({ op: "delete", text: "thirty" })
    expect(moved?.segments).toContainEqual({ op: "insert", text: "sixty" })
  })

  it("leaves a section as removed or added when its heading is not left over on the other side", () => {
    const before = doc(["Old", long.scope], ["Keep", long.term])
    const after = doc(["Keep", long.term], ["New", long.payment])
    expect(statuses(compare(before, after))).toEqual([
      "removed",
      "unchanged",
      "added",
    ])
  })

  it("links same-titled leftovers by identical body rather than by their order", () => {
    const before = doc(
      ["Note", long.scope],
      ["Note", long.payment],
      ["A", "a"],
      ["B", "b"],
      ["C", "c"]
    )
    const after = doc(
      ["A", "a"],
      ["B", "b"],
      ["C", "c"],
      ["Note", long.payment],
      ["Note", long.scope]
    )
    const diffs = compare(before, after)
    expect(statuses(diffs)).toEqual([
      "movedFrom",
      "movedFrom",
      "unchanged",
      "unchanged",
      "unchanged",
      "movedTo",
      "movedTo",
    ])
    for (const d of diffs) {
      if (d.status === "movedTo") expect(d.before?.body).toBe(d.after?.body)
    }
  })

  it("numbers moves in reading order", () => {
    const before = doc(
      ["X", long.scope],
      ["Y", long.payment],
      ["A", "a"],
      ["B", "b"],
      ["C", "c"]
    )
    const after = doc(
      ["A", "a"],
      ["B", "b"],
      ["C", "c"],
      ["Y", long.payment],
      ["X", long.scope]
    )
    const ids = compare(before, after).flatMap((d) =>
      d.status === "movedFrom" ? [[d.before?.title, d.moveId]] : []
    )
    expect(ids).toEqual([
      ["X", 0],
      ["Y", 1],
    ])
  })

  it("reports two same-titled sections that trade places as one staying and one moving", () => {
    const before = doc(["Note", long.scope], ["Note", long.payment])
    const after = doc(["Note", long.payment], ["Note", long.scope])
    expect(statuses(compare(before, after))).toEqual([
      "movedFrom",
      "unchanged",
      "movedTo",
    ])
  })

  it("does not link same-titled leftovers whose text is unrelated", () => {
    const before = doc(["Note", long.scope], ["Anchor", long.term])
    const after = doc(["Anchor", long.term], ["Note", long.payment])
    expect(statuses(compare(before, after))).toEqual([
      "removed",
      "unchanged",
      "added",
    ])
  })

  it("links a moved two-word section when its text is identical", () => {
    const before = doc(
      ["Contact", "Email us."],
      ["A", long.scope],
      ["B", long.term]
    )
    const after = doc(
      ["A", long.scope],
      ["B", long.term],
      ["Contact", "Email us."]
    )
    expect(statuses(compare(before, after))).toEqual([
      "movedFrom",
      "unchanged",
      "unchanged",
      "movedTo",
    ])
  })

  it("does not link a moved two-word section whose text changed", () => {
    const before = doc(
      ["Contact", "Email us."],
      ["A", long.scope],
      ["B", long.term]
    )
    const after = doc(
      ["A", long.scope],
      ["B", long.term],
      ["Contact", "Call us."]
    )
    expect(statuses(compare(before, after))).toEqual([
      "removed",
      "unchanged",
      "unchanged",
      "added",
    ])
  })

  it("returns a comparison without leftovers unchanged", () => {
    const text = doc(["A", "a"], ["B", "b"])
    expect(statuses(compare(text, text))).toEqual(["unchanged", "unchanged"])
  })
})

describe("detectMoves: which sections count as moved", () => {
  it("keeps the section that stayed in place when three sections are reversed around it", () => {
    const text = (name: string) =>
      `The ${name} clause says what the ${name} clause says.`
    const before = doc(
      ["A", text("first")],
      ["B", text("second")],
      ["C", text("third")],
      ["D", text("fourth")],
      ["E", text("fifth")]
    )
    const after = doc(
      ["A", text("first")],
      ["D", text("fourth")],
      ["C", text("third")],
      ["B", text("second")],
      ["E", text("fifth")]
    )
    const diffs = diffDocuments(before, after)
    expectNothingLost(diffs, before, after)
    const moved = diffs.flatMap((d) =>
      d.status === "movedTo" ? [d.after?.title] : []
    )
    const kept = diffs.flatMap((d) =>
      d.status === "unchanged" ? [d.after?.title] : []
    )
    expect(moved).toEqual(["D", "B"])
    expect(kept).toEqual(["A", "C", "E"])
  })
})
