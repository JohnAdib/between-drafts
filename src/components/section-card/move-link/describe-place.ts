import { titleOf } from "@/components/section-title"
import type { Section } from "@/diff"

export const describePlace = (
  when: "Now" | "Was",
  previousSection: Section | null
) =>
  previousSection
    ? `${when} after “${titleOf(previousSection)}”`
    : `${when} the first section`
