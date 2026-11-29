import { describe, expect, it } from "vitest"

import type { Segment } from "@/diff"

import { neighbourOf } from "./neighbour-of"

const segments: Segment[] = [
  { op: "equal", text: "pay" },
  { op: "delete", text: " " },
  { op: "insert", text: "\t" },
  { op: "equal", text: "now" },
]

describe("neighbourOf", () => {
  it("gives the last character of the unchanged text before a change", () => {
    expect(neighbourOf(segments, 1, -1)).toBe("y")
  })

  it("gives the first character of the unchanged text after a change", () => {
    expect(neighbourOf(segments, 1, 1)).toBe("n")
  })

  it("skips text that belongs only to the other draft", () => {
    expect(neighbourOf(segments, 2, -1)).toBe("y")
    expect(neighbourOf(segments, 1, 1)).toBe("n")
  })

  it("is empty at either edge of the body", () => {
    const atTheEdges: Segment[] = [{ op: "insert", text: "new" }]
    expect(neighbourOf(atTheEdges, 0, -1)).toBe("")
    expect(neighbourOf(atTheEdges, 0, 1)).toBe("")
  })

  it("takes text of the same draft as a neighbour", () => {
    const twoInserts: Segment[] = [
      { op: "insert", text: "ab" },
      { op: "delete", text: "x" },
      { op: "insert", text: "cd" },
    ]
    expect(neighbourOf(twoInserts, 2, -1)).toBe("b")
  })
})
