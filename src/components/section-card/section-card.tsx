import type { ViewedControls } from "@/components/section-frame"
import type { MoveInfo, SectionDiff } from "@/diff"

import { AddedOrRemovedCard } from "./added-or-removed-card"
import { ModifiedCard } from "./modified-card"
import { MovedFromCard } from "./moved-from-card"
import { MovedToCard } from "./moved-to-card"

interface SectionCardProps extends ViewedControls {
  row: SectionDiff
  move?: MoveInfo
}

export function SectionCard({
  row,
  move,
  ...viewedControls
}: SectionCardProps) {
  const { status, before, after, segments, moveId } = row

  if (status === "added" && after)
    return (
      <AddedOrRemovedCard kind="added" section={after} {...viewedControls} />
    )

  if (status === "removed" && before)
    return (
      <AddedOrRemovedCard kind="removed" section={before} {...viewedControls} />
    )

  if (status === "modified" && before && after)
    return (
      <ModifiedCard
        before={before}
        after={after}
        segments={segments}
        {...viewedControls}
      />
    )

  if (status === "movedFrom" && before && move && moveId !== null)
    return <MovedFromCard moveId={moveId} section={before} move={move} />

  if (status === "movedTo" && after && move && moveId !== null)
    return (
      <MovedToCard
        moveId={moveId}
        section={after}
        segments={segments}
        move={move}
        {...viewedControls}
      />
    )

  return null
}
