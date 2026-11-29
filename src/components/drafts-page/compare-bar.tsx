import { ArrowRight } from "lucide-react"

import { Button } from "@/components/ui/button"

interface CompareBarProps {
  disabled: boolean
  onCompare: () => void
}

export function CompareBar({ disabled, onCompare }: CompareBarProps) {
  return (
    <div className="sticky bottom-0 -mx-4 flex items-center justify-end gap-4 border-t bg-background/95 px-4 py-3 backdrop-blur md:static md:mx-0 md:border-0 md:bg-transparent md:p-0">
      <span className="hidden text-xs text-muted-foreground md:inline">
        Ctrl + Enter from either side
      </span>
      <Button
        size="lg"
        className="h-10 w-full px-5 md:w-auto"
        disabled={disabled}
        onClick={onCompare}
      >
        Compare drafts
        <ArrowRight aria-hidden />
      </Button>
    </div>
  )
}
