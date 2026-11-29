import { describe, expect, it } from "vitest"
import type { Section, SectionDiff } from "@/diff/model"
import { collapseUnchanged } from "./collapse-unchanged"

const section = (title: string): Section => ({ level: 1, title, body: "text" })

const same = (title: string): SectionDiff => ({
  status: "unchanged",
  before: section(title),
  after: section(title),
  segments: [],
  moveId: null,
})

const added: SectionDiff = {
  status: "added",
  before: null,
  after: section("New"),
  segments: [],
  moveId: null,
}

const removed: SectionDiff = {
  status: "removed",
  before: section("Old"),
  after: null,
  segments: [],
  moveId: null,
}

const folded = (...titles: string[]) => ({
  status: "collapsed",
  sections: titles.map((title) => section(title)),
})

describe("collapseUnchanged", () => {
  it("replaces a run of unchanged sections with one row that holds those sections in order", () => {
    expect(collapseUnchanged([added, same("A"), same("B"), removed])).toEqual([
      added,
      folded("A", "B"),
      removed,
    ])
  })

  it("folds a single unchanged section into a row of one", () => {
    expect(collapseUnchanged([added, same("A"), removed])).toEqual([
      added,
      folded("A"),
      removed,
    ])
  })

  it("keeps separate rows for runs that a change separates", () => {
    expect(
      collapseUnchanged([same("A"), added, same("B"), same("C"), same("D")])
    ).toEqual([folded("A"), added, folded("B", "C", "D")])
  })

  it("returns one row for a comparison in which nothing changed", () => {
    expect(collapseUnchanged([same("A"), same("B")])).toEqual([
      folded("A", "B"),
    ])
  })

  it("passes changed sections through untouched", () => {
    expect(collapseUnchanged([added, removed])).toEqual([added, removed])
  })

  it("returns no rows for an empty comparison", () => {
    expect(collapseUnchanged([])).toEqual([])
  })
})
