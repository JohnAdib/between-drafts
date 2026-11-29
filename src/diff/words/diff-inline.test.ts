import { describe, expect, it } from "vitest"
import type { Segment } from "@/diff/model"
import { diffInline } from "./diff-inline"

const rebuild = (segments: Segment[], skip: "insert" | "delete") =>
  segments
    .filter((segment) => segment.op !== skip)
    .map((segment) => segment.text)
    .join("")

const NO_BREAK_SPACE = String.fromCharCode(0xa0)

describe("diffInline", () => {
  it("reports a replaced phrase as one deletion followed by one insertion", () => {
    expect(
      diffInline("to the tracked doc go", "to the redlined document go")
    ).toEqual([
      { op: "equal", text: "to the " },
      { op: "delete", text: "tracked doc" },
      { op: "insert", text: "redlined document" },
      { op: "equal", text: " go" },
    ])
  })

  it("returns one equal segment for identical text", () => {
    expect(diffInline("same text", "same text")).toEqual([
      { op: "equal", text: "same text" },
    ])
  })

  it("returns no segments for two empty bodies", () => {
    expect(diffInline("", "")).toEqual([])
  })

  it("returns a single insertion when text is added to an empty body", () => {
    expect(diffInline("", "new text")).toEqual([
      { op: "insert", text: "new text" },
    ])
  })

  it("returns a single deletion when a body is emptied", () => {
    expect(diffInline("old text", "")).toEqual([
      { op: "delete", text: "old text" },
    ])
  })

  it("shows a change that is only in spacing instead of calling the text equal", () => {
    const segments = diffInline("a b", "a  b")
    expect(segments.some((segment) => segment.op !== "equal")).toBe(true)
    expect(rebuild(segments, "insert")).toBe("a b")
    expect(rebuild(segments, "delete")).toBe("a  b")
  })

  it.each([
    ["an added paragraph break", "x\ny", "x\n\ny"],
    [
      "a tab replacing a space next to a word edit",
      "pay\tnow please",
      "pay later please",
    ],
    [
      "a non-breaking space next to a word edit",
      `10${NO_BREAK_SPACE}days notice`,
      "30 days notice",
    ],
    ["accents, punctuation and emoji", "café, 🙂 fine", "café! 🪴 fine"],
    ["text without spaces between words", "中文：甲", "中文：乙"],
    ["leading and trailing whitespace", "  x\t", "x  "],
  ])("rebuilds both bodies exactly for %s", (_case, before, after) => {
    const segments = diffInline(before, after)
    expect(rebuild(segments, "insert")).toBe(before)
    expect(rebuild(segments, "delete")).toBe(after)
  })
})

describe("diffInline: replaced phrases", () => {
  it("joins words replaced one after another into one deletion and one insertion", () => {
    expect(
      diffInline(
        "tell the Customer without undue delay if it happens",
        "tell the Customer within forty-eight hours if it happens"
      )
    ).toEqual([
      { op: "equal", text: "tell the Customer " },
      { op: "delete", text: "without undue delay" },
      { op: "insert", text: "within forty-eight hours" },
      { op: "equal", text: " if it happens" },
    ])
  })

  it("keeps two replacements apart when unchanged words lie between them", () => {
    expect(
      diffInline("due thirty days net four", "due sixty days net two")
    ).toEqual([
      { op: "equal", text: "due " },
      { op: "delete", text: "thirty" },
      { op: "insert", text: "sixty" },
      { op: "equal", text: " days net " },
      { op: "delete", text: "four" },
      { op: "insert", text: "two" },
    ])
  })

  it("reports a sentence added at the end as one insertion", () => {
    const changed = diffInline(
      "Fees are fixed.",
      "Fees are fixed. Expenses are extra."
    )
    expect(changed).toEqual([
      { op: "equal", text: "Fees are fixed." },
      { op: "insert", text: " Expenses are extra." },
    ])
  })
})

describe("diffInline: a known limit", () => {
  it("marks a word that survived as replaced when it changed place among replaced words", () => {
    expect(
      diffInline("We need more time here.", "We time our work here.")
    ).toEqual([
      { op: "equal", text: "We " },
      { op: "delete", text: "need more time" },
      { op: "insert", text: "time our work" },
      { op: "equal", text: " here." },
    ])
  })
})

describe("diffInline: phrases stay whole when spacing changes elsewhere", () => {
  it("still reports a replaced phrase as one deletion and one insertion when a paragraph is added after it", () => {
    expect(
      diffInline(
        "Tell the Customer without undue delay.",
        "Tell the Customer within forty-eight hours.\n\nKeep a record."
      )
    ).toEqual([
      { op: "equal", text: "Tell the Customer " },
      { op: "delete", text: "without undue delay" },
      { op: "insert", text: "within forty-eight hours" },
      { op: "equal", text: "." },
      { op: "insert", text: "\n\nKeep a record." },
    ])
  })
})
