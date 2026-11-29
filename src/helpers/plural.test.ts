import { describe, expect, it } from "vitest"

import { plural } from "./plural"

describe("plural", () => {
  it("leaves the noun as it is for exactly one", () => {
    expect(plural(1, "section")).toBe("1 section")
  })

  it("adds an s for none and for more than one", () => {
    expect(plural(0, "section")).toBe("0 sections")
    expect(plural(3, "section")).toBe("3 sections")
  })

  it("adds the s to the last word of a phrase", () => {
    expect(plural(2, "more section")).toBe("2 more sections")
  })
})
