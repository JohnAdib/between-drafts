import { describe, expect, it } from "vitest"
import { countWords } from "@/diff/words"
import { bodyEvidence, similarity } from "./similarity"

const score = (a: string, b: string) => similarity(countWords(a), countWords(b))

describe("similarity", () => {
  it("is 1000 for the same words", () => {
    expect(score("pay within thirty days", "pay within thirty days")).toBe(1000)
  })

  it("is 0 when no word is shared", () => {
    expect(score("alpha beta", "gamma delta")).toBe(0)
  })

  it("is twice the shared words over all words, in thousandths", () => {
    expect(score("one two three four", "one two three five")).toBe(750)
  })

  it("counts a repeated word only as often as both sides repeat it", () => {
    expect(score("the the", "the cat")).toBe(500)
  })

  it("ignores letter case, punctuation and spacing", () => {
    expect(score("Pay, within  30 days.", "pay within 30 DAYS")).toBe(1000)
  })

  it("ignores word order", () => {
    expect(score("buyer shall pay seller", "seller shall pay buyer")).toBe(1000)
  })

  it("gives the same score in both directions", () => {
    expect(score("one two three", "one four")).toBe(
      score("one four", "one two three")
    )
  })

  it("is 0 when either side has no words", () => {
    expect(score("", "some text")).toBe(0)
    expect(score("", "")).toBe(0)
  })

  it("scores the modified section of the reference example at 686", () => {
    expect(
      score(
        "Suggested edits to the tracked doc go here, showcasing what changes we are applying with inline editing TBD",
        "Suggested changes to the redlined document go here, showcasing what changes we are applying with web UI"
      )
    ).toBe(686)
  })
})

const similar = (a: string, b: string) =>
  bodyEvidence(countWords(a), countWords(b)) > 0

describe("bodyEvidence: which bodies count as similar", () => {
  it("accepts two bodies that share exactly 60% of their words", () => {
    expect(score("a b c d e", "a b c x y")).toBe(600)
    expect(similar("a b c d e", "a b c x y")).toBe(true)
  })

  it("rejects two bodies just under 60%", () => {
    expect(score("a b c d e", "a b c x y z")).toBe(545)
    expect(similar("a b c d e", "a b c x y z")).toBe(false)
  })

  it("accepts identical bodies of four words", () => {
    expect(similar("to be decided later", "to be decided later")).toBe(true)
  })

  it("rejects identical bodies of three words as too little text to judge", () => {
    expect(similar("to be decided", "to be decided")).toBe(false)
  })

  it("rejects a long body against a short one however much they share", () => {
    expect(similar("to be decided later", "to be decided")).toBe(false)
  })
})

describe("bodyEvidence", () => {
  const body = (shared: number, own: number, tag: string) =>
    [
      ...Array.from({ length: shared }, (_, i) => `shared${i}`),
      ...Array.from({ length: own }, (_, i) => `${tag}${i}`),
    ].join(" ")
  const evidence = (a: string, b: string) =>
    bodyEvidence(countWords(a), countWords(b))

  it("is the similarity when two bodies are similar", () => {
    expect(evidence("one two three four", "one two three five")).toBe(750)
  })

  it("is 0 when two bodies share less than 60% of their words", () => {
    expect(evidence("a b c d e", "a b c x y z")).toBe(0)
  })

  it("is 0 when either body has fewer than four words", () => {
    expect(evidence("to be decided", "to be decided")).toBe(0)
  })

  it("is 0 for bodies sharing just under 60% of their words (241 of 402), although that rounds to 600", () => {
    const a = body(241, 161, "a")
    const b = body(241, 161, "b")
    expect(score(a, b)).toBe(600)
    expect(evidence(a, b)).toBe(0)
  })

  it("counts bodies sharing exactly 60% of their words", () => {
    expect(evidence(body(300, 200, "a"), body(300, 200, "b"))).toBe(600)
  })
})
