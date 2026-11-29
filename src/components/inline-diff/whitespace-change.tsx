import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { describeWhitespace, WhitespaceMarks } from "./whitespace-marks"

interface WhitespaceChangeProps {
  text: string
  wash: string
  deleted: boolean
  keepsLineBreaks: boolean
}

export function WhitespaceChange({
  text,
  wash,
  deleted,
  keepsLineBreaks,
}: WhitespaceChangeProps) {
  const description = describeWhitespace(text)
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="cursor-help">
          <span className="sr-only select-none">{description}</span>
          <WhitespaceMarks
            text={text}
            wash={wash}
            keepsLineBreaks={keepsLineBreaks}
          />
        </span>
      </TooltipTrigger>
      <TooltipContent className="select-none print:hidden">
        {description} {deleted ? "removed" : "added"}
      </TooltipContent>
    </Tooltip>
  )
}
