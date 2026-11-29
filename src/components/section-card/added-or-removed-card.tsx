import { cn } from "cn"

import { CHANGE_STYLES } from "@/components/change-styles"
import { SectionFrame, type ViewedControls } from "@/components/section-frame"
import { SectionTitle } from "@/components/section-title"
import { BODY_TEXT } from "@/components/text-styles"
import type { Section } from "@/diff"

interface AddedOrRemovedCardProps extends ViewedControls {
  kind: "added" | "removed"
  section: Section
}

export function AddedOrRemovedCard({
  kind,
  section,
  ...viewedControls
}: AddedOrRemovedCardProps) {
  return (
    <SectionFrame
      kind={kind}
      title={<SectionTitle section={section} />}
      {...viewedControls}
    >
      {section.body && (
        <p className={cn(BODY_TEXT, CHANGE_STYLES[kind].ink)}>{section.body}</p>
      )}
    </SectionFrame>
  )
}
