import { InlineDiff } from "@/components/inline-diff"
import { SectionFrame, type ViewedControls } from "@/components/section-frame"
import { HeadingChange, SectionTitle } from "@/components/section-title"
import { type Section, type Segment, sameHeading } from "@/diff"

interface ModifiedCardProps extends ViewedControls {
  before: Section
  after: Section
  segments: Segment[]
}

export function ModifiedCard({
  before,
  after,
  segments,
  ...viewedControls
}: ModifiedCardProps) {
  const renamed = !sameHeading(before, after)
  const textEdited = segments.some((segment) => segment.op !== "equal")
  const renamedLabel = textEdited ? "Renamed and edited" : "Renamed"
  return (
    <SectionFrame
      kind="modified"
      label={renamed ? renamedLabel : undefined}
      title={
        renamed ? (
          <HeadingChange before={before} after={after} />
        ) : (
          <SectionTitle section={after} />
        )
      }
      {...viewedControls}
    >
      {segments.length > 0 && <InlineDiff segments={segments} />}
    </SectionFrame>
  )
}
