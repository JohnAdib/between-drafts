import { describe, expect, it } from "vitest"

import { countWords } from "./count-words"

describe("countWords", () => {
  it("counts how often each word occurs", () => {
    const { total, counts } = countWords("pay now, pay later")
    expect(total).toBe(4)
    expect(counts.get("pay")).toBe(2)
    expect(counts.get("now")).toBe(1)
    expect(counts.get("later")).toBe(1)
  })

  it("ignores letter case and punctuation", () => {
    expect(countWords("Pay. PAY! (pay)").counts.get("pay")).toBe(3)
  })

  it("counts numbers and accented words as words", () => {
    const { counts } = countWords("30 días")
    expect(counts.get("30")).toBe(1)
    expect(counts.get("días")).toBe(1)
  })

  it("finds no words in empty or blank text", () => {
    expect(countWords("").total).toBe(0)
    expect(countWords(" \n\t").total).toBe(0)
  })
})
