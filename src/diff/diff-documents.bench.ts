import { describe, test } from "vitest"
import { diffDocuments } from "./diff-documents"

const WORDS = [
  "party",
  "notice",
  "payment",
  "term",
  "service",
  "written",
  "days",
  "agreement",
  "supplier",
  "buyer",
  "invoice",
  "liability",
  "delivery",
]

function words(count: number, seed: number) {
  const out: string[] = []
  for (let i = 0; i < count; i++) {
    out.push(WORDS[(seed * 31 + i * 17 + ((i * seed) % 7)) % WORDS.length])
  }
  return out.join(" ")
}

function manySections(count: number, editEvery: number, salt: number) {
  const sections: string[] = []
  for (let i = 0; i < count; i++) {
    const edited = salt > 0 && i % editEvery === 0
    sections.push(`# Section ${i}\n\n${words(40, edited ? i + salt : i)}`)
  }
  return sections.join("\n\n")
}

describe("many short sections (the pairing table)", () => {
  for (const count of [100, 300, 1000]) {
    const before = manySections(count, 20, 0)
    const after = manySections(count, 20, 1000)
    test(`${count} sections a side, 1 in 20 edited`, async ({ bench }) => {
      await bench("compare", () => {
        diffDocuments(before, after)
      }).run()
    })
  }
})

describe("one long section (the word diff)", () => {
  for (const count of [2_000, 10_000]) {
    const original = words(count, 1).split(" ")
    const revised = original.map((word, i) => (i % 10 === 0 ? "revised" : word))
    const before = `# Long\n\n${original.join(" ")}`
    const after = `# Long\n\n${revised.join(" ")}`
    test(`${count} words, 1 in 10 changed`, async ({ bench }) => {
      await bench("compare", () => {
        diffDocuments(before, after)
      }).run()
    })
  }
})
