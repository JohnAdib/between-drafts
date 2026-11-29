import { describe, expect, it } from "vitest"

import { countDraftWords } from "./count-draft-words"

describe("countDraftWords", () => {
  it("counts the words of a draft", () => {
    expect(countDraftWords("pay within thirty days")).toBe(4)
  })

  it("does not count the # marks of a heading as a word", () => {
    expect(countDraftWords("# Payment\n\n## Late fees\ndue now")).toBe(5)
  })

  it("counts a word that only contains a #", () => {
    expect(countDraftWords("written in C#")).toBe(3)
  })

  it("is 0 for an empty or blank draft", () => {
    expect(countDraftWords("")).toBe(0)
    expect(countDraftWords(" \n\t")).toBe(0)
  })
})
