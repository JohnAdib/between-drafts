import { describe, expect, it } from "vitest"
import { diffDocuments } from "@/diff"
import { countChanges } from "./count-changes"

const doc = (...sections: [title: string, body?: string][]) =>
  sections.map(([title, body = ""]) => `# ${title}\n${body}`).join("\n\n")

const scope = "This agreement covers the delivery of the services."

const payment = "Invoices are due thirty days after the invoice date."

describe("countChanges", () => {
  it("counts each kind of change in a comparison", () => {
    const before = doc(["Same", "s"], ["Edited", "old words"], ["Gone", "g"])
    const after = doc(["Same", "s"], ["Edited", "new words"], ["Fresh", "f"])
    expect(countChanges(diffDocuments(before, after))).toEqual({
      modified: 1,
      added: 1,
      removed: 1,
      moved: 0,
      unchanged: 1,
    })
  })

  it("counts a move once although it has two ends", () => {
    const before = doc(["A", scope], ["B", payment])
    const after = doc(["B", payment], ["A", scope])
    expect(countChanges(diffDocuments(before, after))).toMatchObject({
      moved: 1,
      added: 0,
      removed: 0,
      unchanged: 1,
    })
  })

  it("returns zeros for an empty comparison", () => {
    expect(countChanges([])).toEqual({
      modified: 0,
      added: 0,
      removed: 0,
      moved: 0,
      unchanged: 0,
    })
  })
})
