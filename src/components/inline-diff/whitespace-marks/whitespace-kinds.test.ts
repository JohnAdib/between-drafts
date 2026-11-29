import { describe, expect, it } from "vitest"
import { whitespaceKinds } from "./whitespace-kinds"

const NO_BREAK_SPACE = String.fromCharCode(0xa0)

describe("whitespaceKinds", () => {
  it("names each character in order: space, tab or line break", () => {
    expect(whitespaceKinds(" \t\n ")).toEqual([
      "space",
      "tab",
      "break",
      "space",
    ])
  })

  it("tells a non-breaking space from an ordinary one", () => {
    expect(whitespaceKinds(` ${NO_BREAK_SPACE}`)).toEqual([
      "space",
      "non-breaking space",
    ])
  })
})
