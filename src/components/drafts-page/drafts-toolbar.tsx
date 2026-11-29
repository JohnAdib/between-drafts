import { ArrowLeftRight, Eraser } from "lucide-react"

import { Button } from "@/components/ui/button"

interface DraftsToolbarProps {
  disabled: boolean
  onSwap: () => void
  onClear: () => void
}

export function DraftsToolbar({
  disabled,
  onSwap,
  onClear,
}: DraftsToolbarProps) {
  return (
    <div className="flex gap-1">
      <Button variant="ghost" size="sm" disabled={disabled} onClick={onSwap}>
        <ArrowLeftRight aria-hidden />
        Swap
      </Button>
      <Button variant="ghost" size="sm" disabled={disabled} onClick={onClear}>
        <Eraser aria-hidden />
        Clear
      </Button>
    </div>
  )
}
