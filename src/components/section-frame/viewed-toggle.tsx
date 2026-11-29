import { cn } from "cn"
import { Circle, CircleCheck } from "lucide-react"

import { Button } from "@/components/ui/button"

interface ViewedToggleProps {
  viewed: boolean
  describedBy: string
  onChange: (viewed: boolean) => void
}

export function ViewedToggle({
  viewed,
  describedBy,
  onChange,
}: ViewedToggleProps) {
  const Icon = viewed ? CircleCheck : Circle
  return (
    <Button
      variant="ghost"
      size="sm"
      aria-pressed={viewed}
      aria-describedby={describedBy}
      onClick={() => onChange(!viewed)}
      className={cn(
        "-mr-2 text-muted-foreground hover:bg-foreground/5 print:hidden",
        viewed && "text-foreground"
      )}
    >
      <Icon
        aria-hidden
        className={cn(viewed && "text-added-ink motion-safe:animate-pop")}
      />
      Viewed
    </Button>
  )
}
