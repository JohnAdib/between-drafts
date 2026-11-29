import { SectionFrame } from "@/components/section-frame"
import { SectionTitle, titleOf } from "@/components/section-title"
import type { MoveInfo, Section } from "@/diff"
import { MoveLabel } from "./move-label"
import { describePlace, MoveLink, moveAnchor } from "./move-link"

interface MovedFromCardProps {
  moveId: number
  section: Section
  move: MoveInfo
}

export function MovedFromCard({ moveId, section, move }: MovedFromCardProps) {
  return (
    <SectionFrame
      kind="moved"
      anchorId={moveAnchor(moveId, "old")}
      quiet
      label={<MoveLabel place="old" direction={move.direction} />}
      title={<SectionTitle section={section} />}
      aside={
        <MoveLink
          targetId={moveAnchor(moveId, "new")}
          scrollsTowards={move.direction}
          screenReaderDestination={`${titleOf(section)} in the revised draft`}
        >
          {describePlace("Now", move.previousInRevised)}
          {move.edited && ", with edits"}
        </MoveLink>
      }
    />
  )
}
