import {
  ArrowDownFromLine,
  ArrowDownToLine,
  ArrowUpFromLine,
  ArrowUpToLine,
} from "lucide-react"

import type { MoveDirection } from "@/diff"

const ICON_BY_PLACE_AND_DIRECTION = {
  old: { up: ArrowUpFromLine, down: ArrowDownFromLine },
  new: { up: ArrowUpToLine, down: ArrowDownToLine },
}

interface MoveLabelProps {
  place: "old" | "new"
  direction: MoveDirection
  edited?: boolean
}

export function MoveLabel({
  place,
  direction,
  edited = false,
}: MoveLabelProps) {
  const Icon = ICON_BY_PLACE_AND_DIRECTION[place][direction]
  return (
    <>
      <Icon aria-hidden />
      <span>
        Moved <span className="sr-only">{direction} </span>
        {place === "old" ? "from here" : "here"}
        {edited && " and edited"}
      </span>
    </>
  )
}
