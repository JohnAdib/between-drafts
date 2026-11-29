import { cn } from "cn"

import { DELETED_TEXT, INSERTED_TEXT } from "@/components/text-styles"
import type { Section } from "@/diff"

import { SectionTitle } from "./section-title"

interface HeadingChangeProps {
  before: Section
  after: Section
}

export function HeadingChange({ before, after }: HeadingChangeProps) {
  const levelChanged = before.level !== after.level
  const heading = (section: Section) => (
    <>
      {levelChanged && section.level > 0 && `${"#".repeat(section.level)} `}
      <SectionTitle section={section} />
    </>
  )
  return (
    <>
      <del className={cn(DELETED_TEXT, "font-normal")}>{heading(before)}</del>{" "}
      <ins className={INSERTED_TEXT}>{heading(after)}</ins>
    </>
  )
}
