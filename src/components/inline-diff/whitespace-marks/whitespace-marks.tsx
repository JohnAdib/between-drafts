import { cn } from "cn"
import { ArrowRight, CornerDownLeft } from "lucide-react"
import { Fragment } from "react"

import { whitespaceKinds } from "./whitespace-kinds"

const ICON = "inline size-3.5 align-[-0.15em]"
const EACH_LINE_WITH_ITS_BREAK = /[^\n]*\n|[^\n]+/g

interface WhitespaceMarksProps {
  text: string
  wash: string
  keepsLineBreaks: boolean
}

export function WhitespaceMarks({
  text,
  wash,
  keepsLineBreaks,
}: WhitespaceMarksProps) {
  const lines = text.match(EACH_LINE_WITH_ITS_BREAK) ?? []
  return lines.map((line, lineIndex) => {
    const copyableWhitespace = line.replace("\n", "")
    return (
      <Fragment key={lineIndex}>
        <span aria-hidden className={cn(wash, "select-none")}>
          {whitespaceKinds(line).map((kind, index) => (
            <Fragment key={index}>
              {kind === "space" && "·"}
              {kind === "non-breaking space" && "°"}
              {kind === "tab" && <ArrowRight className={ICON} />}
              {kind === "break" && <CornerDownLeft className={ICON} />}
            </Fragment>
          ))}
        </span>
        {copyableWhitespace !== "" && (
          <span aria-hidden className="sr-only whitespace-pre">
            {copyableWhitespace}
          </span>
        )}
        {keepsLineBreaks && line.endsWith("\n") && "\n"}
      </Fragment>
    )
  })
}
