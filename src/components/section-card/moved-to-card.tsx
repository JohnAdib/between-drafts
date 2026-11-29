import { InlineDiff } from "@/components/inline-diff"
import { SectionFrame, type ViewedControls } from "@/components/section-frame"
import { SectionTitle, titleOf } from "@/components/section-title"
import type { MoveInfo, Section, Segment } from "@/diff"
import { MoveLabel } from "./move-label"
import { describePlace, MoveLink, moveAnchor } from "./move-link"

interface MovedToCardProps extends ViewedControls {
  moveId: number
  section: Section
  segments: Segment[]
  move: MoveInfo
}

export function MovedToCard({
  moveId,
  section,
  segments,
  move,
  ...viewedControls
}: MovedToCardProps) {
  const oppositeDirection = move.direction === "up" ? "down" : "up"
  return (
    <SectionFrame
      kind="moved"
      anchorId={moveAnchor(moveId, "new")}
      label={
        <MoveLabel
          place="new"
          direction={move.direction}
          edited={move.edited}
        />
      }
      title={<SectionTitle section={section} />}
      aside={
        <MoveLink
          targetId={moveAnchor(moveId, "old")}
          scrollsTowards={oppositeDirection}
          screenReaderDestination={`${titleOf(section)} in the original draft`}
        >
          {describePlace("Was", move.previousInOriginal)}
        </MoveLink>
      }
      {...viewedControls}
    >
      {segments.length > 0 && <InlineDiff segments={segments} />}
    </SectionFrame>
  )
}
