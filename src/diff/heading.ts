import type { Section } from "./model"

export const sameHeading = (a: Section, b: Section) =>
  a.level === b.level && a.title === b.title

export const headingKey = (section: Section) =>
  `${section.level} ${section.title}`
