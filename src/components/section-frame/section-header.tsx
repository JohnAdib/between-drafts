import { cn } from "cn"
import { ChevronsDownUp } from "lucide-react"
import type { MouseEvent, ReactNode } from "react"

import { CHANGE_STYLES, type ChangeKind } from "@/components/change-styles"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CardHeader, CardTitle } from "@/components/ui/card"

import { ViewedToggle } from "./viewed-toggle"

const OLD_PLACE_BADGE =
  "border-dashed border-moved-ink/50 bg-transparent text-moved-ink"

interface SectionHeaderProps {
  kind: ChangeKind
  headingId: string
  label: ReactNode
  title: ReactNode
  aside?: ReactNode
  quiet: boolean
  viewed: boolean
  onViewedChange?: (viewed: boolean) => void
  onHide?: () => void
}

export function SectionHeader({
  kind,
  headingId,
  label,
  title,
  aside,
  quiet,
  viewed,
  onViewedChange,
  onHide,
}: SectionHeaderProps) {
  const style = CHANGE_STYLES[kind]
  const mutedTitle = quiet || viewed || kind === "unchanged"

  const hideUnlessSelectingText = (event: MouseEvent) => {
    const clickedTheButton = (event.target as Element).closest("button")
    const noTextSelected = window.getSelection()?.isCollapsed
    if (clickedTheButton || noTextSelected) onHide?.()
  }

  return (
    <CardHeader
      onClick={onHide && hideUnlessSelectingText}
      className={cn(
        "flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 py-3 sm:px-5",
        onHide && "cursor-pointer"
      )}
    >
      <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-0.5">
        <CardTitle
          className={cn(
            "min-w-0 wrap-anywhere transition-colors duration-300",
            mutedTitle ? "text-muted-foreground" : style.ink
          )}
        >
          <h2 id={headingId} className="whitespace-pre-wrap">
            {style.titleMark && (
              <span aria-hidden className="select-none">
                {style.titleMark}{" "}
              </span>
            )}
            {title}
          </h2>
        </CardTitle>
        {aside && <p className="text-sm select-none">{aside}</p>}
      </div>
      <div className="ml-auto flex shrink-0 items-center gap-1 select-none">
        <Badge className={quiet ? OLD_PLACE_BADGE : style.badge}>{label}</Badge>
        {onViewedChange && (
          <ViewedToggle
            viewed={viewed}
            describedBy={headingId}
            onChange={onViewedChange}
          />
        )}
        {onHide && (
          <Button
            variant="ghost"
            size="sm"
            aria-describedby={headingId}
            className="-mr-2 text-muted-foreground hover:bg-foreground/5 print:hidden"
          >
            <ChevronsDownUp aria-hidden />
            Hide
          </Button>
        )}
      </div>
    </CardHeader>
  )
}
