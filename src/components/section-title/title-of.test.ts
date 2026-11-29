import { describe, expect, it } from "vitest"

import type { Section } from "@/diff"

import { titleOf } from "./title-of"

const section = (title: string, body = "", level = 1): Section => ({
  level,
  title,
  body,
})

describe("titleOf", () => {
  it("is the section's own title when it has one", () => {
    expect(titleOf(section("Payment"))).toBe("Payment")
  })

  it("names the text before the first heading", () => {
    expect(titleOf(section("", "intro", 0))).toBe("Before first heading")
  })

  it("names a heading that has no title", () => {
    expect(titleOf(section(""))).toBe("Untitled section")
  })
})
