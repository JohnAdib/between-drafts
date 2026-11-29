import { cn } from "cn"

import { CHANGE_STYLES } from "@/components/change-styles"
import { SectionFrame } from "@/components/section-frame"
import { SectionTitle } from "@/components/section-title"
import { BODY_TEXT } from "@/components/text-styles"
import type { Section } from "@/diff"

interface UnchangedCardProps {
  section: Section
  onHide: () => void
}

export function UnchangedCard({ section, onHide }: UnchangedCardProps) {
  return (
    <SectionFrame
      kind="unchanged"
      title={<SectionTitle section={section} />}
      onHide={onHide}
    >
      {section.body && (
        <p className={cn(BODY_TEXT, CHANGE_STYLES.unchanged.ink)}>
          {section.body}
        </p>
      )}
    </SectionFrame>
  )
}
