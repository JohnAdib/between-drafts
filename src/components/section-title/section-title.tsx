import type { Section } from "@/diff"

import { titleOf } from "./title-of"

interface SectionTitleProps {
  section: Section
}

export function SectionTitle({ section }: SectionTitleProps) {
  const hasOwnTitle = section.level > 0 && section.title !== ""
  if (hasOwnTitle) return section.title
  return <span className="select-none">{titleOf(section)}</span>
}
