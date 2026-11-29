import { cn } from "cn"
import { CHANGED_TEXT } from "@/components/text-styles"
import type { Segment } from "@/diff"
import { neighbourOf } from "./neighbour-of"
import { isWhitespace, splitOddWhitespace } from "./odd-whitespace"
import { WhitespaceChange } from "./whitespace-change"

const LINE_BREAK_RUNS = /(\n+)/

interface ChangedSegmentProps {
  segments: Segment[]
  index: number
}

export function ChangedSegment({ segments, index }: ChangedSegmentProps) {
  const { op, text } = segments[index]
  if (op === "equal") return text

  const deleted = op === "delete"
  const Tag = deleted ? "del" : "ins"
  const style = CHANGED_TEXT[op]
  const onlyWhitespace = isWhitespace(text)
  const parts = splitOddWhitespace(
    text,
    neighbourOf(segments, index, -1),
    neighbourOf(segments, index, 1)
  )

  return (
    <Tag className={style.ink}>
      {parts.map((part, partIndex) =>
        part.odd ? (
          <WhitespaceChange
            key={partIndex}
            text={part.text}
            wash={cn(style.wash, onlyWhitespace && "px-1")}
            deleted={deleted}
            keepsLineBreaks={!(deleted && onlyWhitespace)}
          />
        ) : (
          part.text.split(LINE_BREAK_RUNS).map((piece, pieceIndex) =>
            piece === "" || piece.startsWith("\n") ? (
              piece
            ) : (
              <span key={`${partIndex}-${pieceIndex}`} className={style.wash}>
                {piece}
              </span>
            )
          )
        )
      )}
    </Tag>
  )
}
