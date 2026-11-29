import { describe, expect, it } from "vitest"
import { describeWhitespace } from "./describe-whitespace"

const NO_BREAK_SPACE = String.fromCharCode(0xa0)

describe("describeWhitespace", () => {
  it("names one kind of whitespace with its count", () => {
    expect(describeWhitespace(" ")).toBe("1 space")
    expect(describeWhitespace("\n\n")).toBe("2 line breaks")
    expect(describeWhitespace("\t")).toBe("1 tab")
    expect(describeWhitespace(NO_BREAK_SPACE)).toBe("1 non-breaking space")
  })

  it("lists runs in the order they occur, so a swapped order reads differently", () => {
    expect(describeWhitespace("  \n\t")).toBe("2 spaces, 1 line break, 1 tab")
    expect(describeWhitespace("\t\n  ")).toBe("1 tab, 1 line break, 2 spaces")
  })
})
