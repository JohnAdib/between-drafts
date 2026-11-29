import { describe, expect, it } from "vitest"
import { diffDocuments } from "@/diff"
import type { Section } from "@/diff/model"
import { describeMoves } from "./describe-moves"

const section = (title: string, body = "", level = 1): Section => ({
  level,
  title,
  body,
})

const doc = (...sections: [title: string, body?: string][]) =>
  sections.map(([title, body = ""]) => `# ${title}\n${body}`).join("\n\n")

const scope = "This agreement covers the delivery of the services."

const payment = "Invoices are due thirty days after the invoice date."

const term = "Either party may end this agreement with written notice."

const notices = "Notices must be sent in writing to the registered address."

const movesIn = (before: string, after: string) => [
  ...describeMoves(diffDocuments(before, after)).values(),
]

describe("describeMoves", () => {
  it("says a section moved down, from the start to after the section it now follows", () => {
    const before = doc(["A", scope], ["B", payment], ["C", term])
    const after = doc(["B", payment], ["C", term], ["A", scope])
    expect(movesIn(before, after)).toEqual([
      {
        direction: "down",
        edited: false,
        previousInOriginal: null,
        previousInRevised: section("C", term),
      },
    ])
  })

  it("says a section moved up, from after the section it used to follow to the start", () => {
    const before = doc(["A", scope], ["B", payment], ["C", term])
    const after = doc(["C", term], ["A", scope], ["B", payment])
    expect(movesIn(before, after)).toEqual([
      {
        direction: "up",
        edited: false,
        previousInOriginal: section("B", payment),
        previousInRevised: null,
      },
    ])
  })

  it("describes each move on its own when one section moved up and another moved down", () => {
    const before = doc(
      ["Scope", scope],
      ["Payment", payment],
      ["Middle", "stays"],
      ["Also", "stays too"],
      ["Termination", term],
      ["Notices", notices]
    )
    const after = doc(
      ["Scope", scope],
      ["Termination", term],
      ["Middle", "stays"],
      ["Also", "stays too"],
      ["Payment", payment],
      ["Notices", notices]
    )
    expect(movesIn(before, after)).toEqual([
      {
        direction: "down",
        edited: false,
        previousInOriginal: section("Scope", scope),
        previousInRevised: section("Also", "stays too"),
      },
      {
        direction: "up",
        edited: false,
        previousInOriginal: section("Also", "stays too"),
        previousInRevised: section("Scope", scope),
      },
    ])
  })

  it("names the neighbours in each document even when sections above were removed", () => {
    const before = doc(
      ["X", "gone"],
      ["Y", "also gone"],
      ["A", scope],
      ["B", payment],
      ["C", term]
    )
    const after = doc(["B", payment], ["A", scope], ["C", term])
    expect(movesIn(before, after)).toEqual([
      {
        direction: "down",
        edited: false,
        previousInOriginal: section("Y", "also gone"),
        previousInRevised: section("B", payment),
      },
    ])
  })

  it("says a moved section was also edited when its text changed, whichever end comes first", () => {
    const edited = payment.replace("thirty", "sixty")
    const before = doc(["A", scope], ["B", payment], ["C", term])
    const down = doc(["A", scope], ["C", term], ["B", edited])
    const up = doc(["B", edited], ["A", scope], ["C", term])
    expect(movesIn(before, down)).toMatchObject([
      { direction: "down", edited: true },
    ])
    expect(movesIn(before, up)).toMatchObject([
      { direction: "up", edited: true },
    ])
  })

  it("returns nothing for a comparison without moves", () => {
    const text = doc(["A", scope], ["B", payment])
    expect(describeMoves(diffDocuments(text, text)).size).toBe(0)
  })
})
