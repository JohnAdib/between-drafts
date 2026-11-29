import { describe, expect, it } from "vitest"

import type { Section } from "@/diff"

import { describePlace } from "./describe-place"

const section = (title: string, body = "", level = 1): Section => ({
  level,
  title,
  body,
})

describe("describePlace", () => {
  it("names the section a moved section follows now", () => {
    expect(describePlace("Now", section("Scope"))).toBe("Now after “Scope”")
  })

  it("names the section a moved section used to follow", () => {
    expect(describePlace("Was", section("Fees"))).toBe("Was after “Fees”")
  })

  it("says the section is or was the first one when nothing comes before it", () => {
    expect(describePlace("Now", null)).toBe("Now the first section")
    expect(describePlace("Was", null)).toBe("Was the first section")
  })

  it("uses the name given to text before the first heading", () => {
    expect(describePlace("Was", section("", "intro", 0))).toBe(
      "Was after “Before first heading”"
    )
  })
})
