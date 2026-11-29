import { cn } from "cn"
import { type ReactNode, useId } from "react"

import { CHANGE_STYLES, type ChangeKind } from "@/components/change-styles"
import { Slide } from "@/components/slide"
import { Card, CardContent } from "@/components/ui/card"

import { SectionHeader } from "./section-header"

export interface ViewedControls {
  viewed: boolean
  onViewedChange: (viewed: boolean) => void
}

interface SectionFrameProps extends Partial<ViewedControls> {
  kind: ChangeKind
  title: ReactNode
  label?: ReactNode
  aside?: ReactNode
  anchorId?: string
  quiet?: boolean
  onHide?: () => void
  children?: ReactNode
}

export function SectionFrame({
  kind,
  title,
  label = CHANGE_STYLES[kind].label,
  aside,
  anchorId,
  quiet = false,
  viewed = false,
  onViewedChange,
  onHide,
  children,
}: SectionFrameProps) {
  const style = CHANGE_STYLES[kind]
  const headingId = useId()
  return (
    <Card
      id={anchorId}
      tabIndex={anchorId ? -1 : undefined}
      className={cn(
        "break-inside-avoid gap-0 rounded-lg py-0 text-base outline-none print:block print:overflow-visible print:ring-inset",
        anchorId && "focus-visible:ring-2 focus-visible:ring-moved-ink/60",
        style.card,
        quiet
          ? "border border-dashed border-moved-line bg-transparent ring-0"
          : "transition-shadow duration-300 hover:shadow-md hover:shadow-foreground/5 print:shadow-none"
      )}
    >
      <SectionHeader
        kind={kind}
        headingId={headingId}
        label={label}
        title={title}
        aside={aside}
        quiet={quiet}
        viewed={viewed}
        onViewedChange={onViewedChange}
        onHide={onHide}
      />
      {children && (
        <Slide open={!viewed} printsWhenClosed>
          <CardContent
            className={cn("border-t px-4 py-4 sm:px-5", style.bodyDivider)}
          >
            {children}
          </CardContent>
        </Slide>
      )}
    </Card>
  )
}
