import { describe, expect, it } from "vitest"
import { parseSections } from "./parse-sections"

const BYTE_ORDER_MARK = String.fromCharCode(0xfeff)

const LINE_SEPARATOR = String.fromCharCode(0x2028)

const bodyOf = (text: string) => parseSections(text)[0].body

describe("parseSections: sections", () => {
  it("returns one section per heading line, in document order", () => {
    expect(parseSections("# One\nfirst\n# Two\nsecond")).toEqual([
      { level: 1, title: "One", body: "first" },
      { level: 1, title: "Two", body: "second" },
    ])
  })

  it("puts text before the first heading in a level 0 section with an empty title", () => {
    expect(parseSections("intro\n# A\nbody")).toEqual([
      { level: 0, title: "", body: "intro" },
      { level: 1, title: "A", body: "body" },
    ])
  })

  it("returns no level 0 section when only blank lines precede the first heading, however many", () => {
    expect(parseSections("\n  \n# A")).toEqual([
      { level: 1, title: "A", body: "" },
    ])
    expect(parseSections("\n\n\n\n\n# A")).toEqual([
      { level: 1, title: "A", body: "" },
    ])
  })

  it("returns no sections for an empty or whitespace-only document", () => {
    expect(parseSections("")).toEqual([])
    expect(parseSections(" \n\t\n")).toEqual([])
  })

  it("gives consecutive headings empty bodies", () => {
    expect(parseSections("# A\n# B\n# C").map((s) => s.body)).toEqual([
      "",
      "",
      "",
    ])
  })
})

describe("parseSections: headings", () => {
  it("records the heading level as the number of # characters", () => {
    expect(parseSections("# A\n## B\n### C").map((s) => s.level)).toEqual([
      1, 2, 3,
    ])
  })

  it("accepts a heading with no space after # and drops the spaces around the title", () => {
    expect(parseSections("#Tight\n#   Padded   ")).toEqual([
      { level: 1, title: "Tight", body: "" },
      { level: 1, title: "Padded", body: "" },
    ])
  })

  it("keeps the spacing inside a title as typed", () => {
    expect(parseSections("# Payment   terms")[0].title).toBe("Payment   terms")
  })

  it("accepts a bare # as a heading with an empty title", () => {
    expect(parseSections("#\nbody")).toEqual([
      { level: 1, title: "", body: "body" },
    ])
  })

  it("reads a heading of only # marks as an empty title, with or without closing marks", () => {
    expect(parseSections("###")).toEqual([{ level: 3, title: "", body: "" }])
    expect(parseSections("### ###")).toEqual([
      { level: 3, title: "", body: "" },
    ])
  })

  it("drops closing # marks from a title but keeps a # that is part of a word", () => {
    expect(parseSections("## Scope ##")[0]).toEqual({
      level: 2,
      title: "Scope",
      body: "",
    })
    expect(parseSections("# Notes on C#")[0].title).toBe("Notes on C#")
  })

  it("accepts a heading indented by up to three spaces", () => {
    expect(parseSections("   # A\nbody")).toEqual([
      { level: 1, title: "A", body: "body" },
    ])
  })

  it("leaves a # line indented by four or more spaces in the body, as typed", () => {
    expect(parseSections("# A\n    # not a heading")).toEqual([
      { level: 1, title: "A", body: "    # not a heading" },
    ])
  })

  it("keeps a Unicode line separator inside a heading from ending the heading", () => {
    expect(parseSections(`# A${LINE_SEPARATOR}B\nbody`)).toEqual([
      { level: 1, title: `A${LINE_SEPARATOR}B`, body: "body" },
    ])
  })
})

describe("parseSections: a body is kept exactly as written", () => {
  it("keeps every line break inside a body, including repeated blank lines", () => {
    expect(bodyOf("# A\none\n\n\ntwo\nthree")).toBe("one\n\n\ntwo\nthree")
  })

  it("keeps indentation, repeated spaces, tabs and trailing spaces on a line", () => {
    expect(bodyOf("# A\n  pay \t within   30 days  \nnext")).toBe(
      "  pay \t within   30 days  \nnext"
    )
  })

  it("keeps trailing spaces on the last line of a body", () => {
    expect(bodyOf("# A\ntext  \n\n# B")).toBe("text  ")
  })

  it("keeps a line of only spaces between two lines of text", () => {
    expect(bodyOf("# A\none\n  \ntwo")).toBe("one\n  \ntwo")
  })

  it("gives different bodies for the same words wrapped onto different lines", () => {
    expect(bodyOf("# A\nfirst line\nsecond line")).not.toBe(
      bodyOf("# A\nfirst line second line")
    )
  })

  it("keeps the text of a preamble with the extra blank lines above it", () => {
    expect(parseSections("\n\n\nintro\n\n# A")[0]).toEqual({
      level: 0,
      title: "",
      body: "\n\nintro",
    })
  })
})

describe("parseSections: one blank line next to a heading is the gap, not content", () => {
  it("gives the same body with or without one blank line between a heading and its text", () => {
    expect(bodyOf("# A\n\ntext")).toBe("text")
    expect(bodyOf("# A\n  \ntext")).toBe("text")
    expect(bodyOf("# A\ntext")).toBe("text")
  })

  it("keeps every blank line after the first between a heading and its text", () => {
    expect(bodyOf("# A\n\n\n\ntext")).toBe("\n\ntext")
  })

  it("gives the same body with or without one blank line before the next heading", () => {
    expect(bodyOf("# A\ntext\n\n# B")).toBe("text")
    expect(bodyOf("# A\ntext\n# B")).toBe("text")
  })

  it("keeps every blank line after the first before the next heading", () => {
    expect(bodyOf("# A\ntext\n\n\n\n# B")).toBe("text\n\n")
  })

  it("gives the last section the same body whether the document ends at its text, with a line break or with one blank line", () => {
    expect(bodyOf("# A\ntext")).toBe("text")
    expect(bodyOf("# A\ntext\n")).toBe("text")
    expect(bodyOf("# A\ntext\n\n")).toBe("text")
  })

  it("keeps every blank line after the first at the end of the document", () => {
    expect(bodyOf("# A\ntext\n\n\n\n")).toBe("text\n\n")
  })

  it("gives a section with no text and up to two blank lines an empty body", () => {
    expect(bodyOf("# A\n# B")).toBe("")
    expect(bodyOf("# A\n\n# B")).toBe("")
    expect(bodyOf("# A\n\n\n# B")).toBe("")
  })

  it("keeps the blank lines beyond those two in a section with no text, before a heading and at the end of the document", () => {
    expect(bodyOf("# A\n\n\n\n# B")).toBe("\n")
    expect(bodyOf("# A\n\n\n\n\n# B")).toBe("\n\n")
    expect(bodyOf("# A\n\n\n\n")).toBe("\n")
  })
})

describe("parseSections: files from other systems", () => {
  it("reads CRLF and CR line endings the same as LF", () => {
    const expected = parseSections("# A\none\n\ntwo\n# B\nthree")
    expect(parseSections("# A\r\none\r\n\r\ntwo\r\n# B\r\nthree")).toEqual(
      expected
    )
    expect(parseSections("# A\rone\r\rtwo\r# B\rthree")).toEqual(expected)
  })

  it("ignores a byte order mark at the start of the document", () => {
    expect(parseSections(`${BYTE_ORDER_MARK}# A\nbody`)).toEqual([
      { level: 1, title: "A", body: "body" },
    ])
  })
})
