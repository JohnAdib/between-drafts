import { describe, expect, it } from "vitest"
import { isWhitespace, splitOddWhitespace } from "./split-odd-whitespace"

const NO_BREAK_SPACE = String.fromCharCode(0xa0)

describe("isWhitespace", () => {
  it("is true for text made only of spaces, tabs and line breaks", () => {
    expect(isWhitespace(" \t\n")).toBe(true)
  })

  it("is false for text with any visible character, and for empty text", () => {
    expect(isWhitespace("a ")).toBe(false)
    expect(isWhitespace("")).toBe(false)
  })
})

describe("splitOddWhitespace", () => {
  const split = (text: string, before = "x", after = "x") =>
    splitOddWhitespace(text, before, after).map((part) =>
      part.odd ? [part.text] : part.text
    )

  it("leaves the single spaces between words alone", () => {
    expect(split("tracked doc here")).toEqual(["tracked doc here"])
  })

  it("sets apart a run of two or more spaces", () => {
    expect(split("old  ")).toEqual(["old", ["  "]])
  })

  it("leaves a line break or a paragraph break beside words to the layout, which already shows them", () => {
    expect(split("\n\nNew paragraph.")).toEqual(["\n\nNew paragraph."])
    expect(split("one\ntwo")).toEqual(["one\ntwo"])
  })

  it("sets apart three or more line breaks in a row beside words: the blank lines beyond a paragraph break", () => {
    expect(split("\n\n\nNew paragraph.")).toEqual([
      ["\n\n\n"],
      "New paragraph.",
    ])
    expect(split("end.\n\n\n\n\nNext")).toEqual([
      "end.",
      ["\n\n\n\n\n"],
      "Next",
    ])
  })

  it("sets apart text that is whitespace and nothing else, even one space or one line break", () => {
    expect(split(" ")).toEqual([[" "]])
    expect(split("\n")).toEqual([["\n"]])
    expect(split("\n\n")).toEqual([["\n\n"]])
  })

  it("sets apart tabs and non-breaking spaces of any length", () => {
    expect(split(`a\tb${NO_BREAK_SPACE}c`)).toEqual([
      "a",
      ["\t"],
      "b",
      [NO_BREAK_SPACE],
      "c",
    ])
  })

  it("sets apart a space left at the end of a line, and not the line break after it", () => {
    expect(split("end. \nNext")).toEqual(["end.", [" "], "\nNext"])
  })

  it("sets apart a space that starts a line", () => {
    expect(split("\n next")).toEqual(["\n", [" "], "next"])
  })

  it("leaves a single space at either edge alone when a word follows or comes before", () => {
    expect(split(" and more")).toEqual([" and more"])
    expect(split("more and ")).toEqual(["more and "])
  })

  it("sets apart a single space at the edge when what comes next is a line break or nothing", () => {
    expect(split("new ", "x", "\n")).toEqual(["new", [" "]])
    expect(split("new ", "x", "")).toEqual(["new", [" "]])
    expect(split(" new", "\n", "x")).toEqual([[" "], "new"])
  })
})
