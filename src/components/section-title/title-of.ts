import type { Section } from "@/diff"

const PREAMBLE_TITLE = "Before first heading"
const MISSING_TITLE = "Untitled section"

export function titleOf(section: Section) {
  if (section.level === 0) return PREAMBLE_TITLE
  return section.title || MISSING_TITLE
}
