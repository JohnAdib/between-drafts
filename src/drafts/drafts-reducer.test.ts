import { describe, expect, it } from "vitest"

import type { DraftsAction } from "./drafts-action"
import { draftsReducer } from "./drafts-reducer"
import { emptyDrafts } from "./empty-drafts"

const example = {
  name: "Sample",
  description: "A sample pair.",
  original: "# A\nold",
  revised: "# A\nnew",
}

const draftsAfter = (...actions: DraftsAction[]) =>
  actions.reduce(draftsReducer, emptyDrafts())

describe("draftsReducer: starting out", () => {
  it("starts with two empty drafts that came from no file", () => {
    expect(emptyDrafts()).toEqual({
      original: { text: "", fileName: null },
      revised: { text: "", fileName: null },
      isUntouchedExample: false,
    })
  })
})

describe("draftsReducer: typing", () => {
  it("puts typed text on the side it was typed in and leaves the other side alone", () => {
    const drafts = draftsAfter({ type: "edit", side: "revised", text: "# A" })
    expect(drafts.revised.text).toBe("# A")
    expect(drafts.original.text).toBe("")
  })

  it("forgets the file name once the text of a loaded file is edited", () => {
    const drafts = draftsAfter(
      { type: "loadFile", side: "original", text: "# A", fileName: "a.txt" },
      { type: "edit", side: "original", text: "# A!" }
    )
    expect(drafts.original).toEqual({ text: "# A!", fileName: null })
  })
})

describe("draftsReducer: loading a file", () => {
  it("keeps the text and the name of the file on its side", () => {
    const drafts = draftsAfter({
      type: "loadFile",
      side: "revised",
      text: "# B",
      fileName: "b.txt",
    })
    expect(drafts.revised).toEqual({ text: "# B", fileName: "b.txt" })
    expect(drafts.original).toEqual({ text: "", fileName: null })
  })
})

describe("draftsReducer: loading an example", () => {
  it("fills both drafts from the example, with no file names", () => {
    const drafts = draftsAfter({ type: "loadExample", example })
    expect(drafts.original).toEqual({ text: "# A\nold", fileName: null })
    expect(drafts.revised).toEqual({ text: "# A\nnew", fileName: null })
  })

  it("marks the drafts as an untouched example", () => {
    expect(
      draftsAfter({ type: "loadExample", example }).isUntouchedExample
    ).toBe(true)
  })

  it.each<[string, DraftsAction]>([
    ["typing", { type: "edit", side: "original", text: "# A\nold" }],
    ["swapping", { type: "swap" }],
    ["clearing", { type: "clear" }],
    [
      "loading a file with the example's own text",
      {
        type: "loadFile",
        side: "original",
        text: "# A\nold",
        fileName: "a.txt",
      },
    ],
  ])("no longer calls them an untouched example after %s", (_what, action) => {
    const drafts = draftsAfter({ type: "loadExample", example }, action)
    expect(drafts.isUntouchedExample).toBe(false)
  })
})

describe("draftsReducer: swap", () => {
  it("exchanges the two drafts together with their file names", () => {
    const drafts = draftsAfter(
      { type: "loadFile", side: "original", text: "# A", fileName: "a.txt" },
      { type: "edit", side: "revised", text: "# B" },
      { type: "swap" }
    )
    expect(drafts.original).toEqual({ text: "# B", fileName: null })
    expect(drafts.revised).toEqual({ text: "# A", fileName: "a.txt" })
  })
})

describe("draftsReducer: clear", () => {
  it("empties both drafts and forgets their file names", () => {
    const drafts = draftsAfter(
      { type: "loadFile", side: "original", text: "# A", fileName: "a.txt" },
      { type: "edit", side: "revised", text: "# B" },
      { type: "clear" }
    )
    expect(drafts).toEqual(emptyDrafts())
  })
})
