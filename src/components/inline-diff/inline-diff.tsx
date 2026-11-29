import { memo } from "react"

import { BODY_TEXT } from "@/components/text-styles"
import type { Segment } from "@/diff"

import { ChangedSegment } from "./changed-segment"

interface InlineDiffProps {
  segments: Segment[]
}

export const InlineDiff = memo(function InlineDiff({
  segments,
}: InlineDiffProps) {
  return (
    <p className={`${BODY_TEXT} [&_del+ins]:ml-1`}>
      {segments.map((_, index) => (
        <ChangedSegment key={index} segments={segments} index={index} />
      ))}
    </p>
  )
})
