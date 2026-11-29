import { FileText, Upload } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"

interface DraftPanelHeaderProps {
  label: string
  textAreaId: string
  fileName: string | null
  onChooseFile: () => void
}

export function DraftPanelHeader({
  label,
  textAreaId,
  fileName,
  onChooseFile,
}: DraftPanelHeaderProps) {
  return (
    <CardHeader className="flex items-center gap-3 px-4 py-3 sm:px-5">
      <CardTitle>
        <Label htmlFor={textAreaId} className="text-base font-medium">
          {label}
        </Label>
      </CardTitle>
      {fileName && (
        <Badge className="min-w-0 shrink bg-muted text-muted-foreground">
          <FileText aria-hidden />
          <span className="truncate">{fileName}</span>
        </Badge>
      )}
      <Button
        variant="outline"
        size="sm"
        className="ml-auto"
        aria-label={`Choose file for ${label}`}
        onClick={onChooseFile}
      >
        <Upload aria-hidden />
        Choose file
      </Button>
    </CardHeader>
  )
}
