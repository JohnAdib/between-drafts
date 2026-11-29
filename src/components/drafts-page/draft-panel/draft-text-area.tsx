import { cn } from "cn"
import { Upload } from "lucide-react"
import { type DragEvent, type KeyboardEvent, useId } from "react"

import { BODY_TEXT } from "@/components/text-styles"
import { Textarea } from "@/components/ui/textarea"

interface DraftTextAreaProps {
  id: string
  text: string
  onEdit: (text: string) => void
  onSubmit: () => void
}

function EmptyDraftHint({ id }: { id: string }) {
  return (
    <div
      id={id}
      className="pointer-events-none absolute inset-0 grid place-content-center justify-items-center gap-2 px-6 text-center text-sm text-muted-foreground"
    >
      <Upload className="size-6 opacity-60" aria-hidden />
      <p>
        Drop a .txt file here, paste, or start typing.
        <br />A line that starts with # begins a section.
      </p>
    </div>
  )
}

export function DraftTextArea({
  id,
  text,
  onEdit,
  onSubmit,
}: DraftTextAreaProps) {
  const hintId = useId()
  const isEmpty = text === ""

  const submitOnCtrlEnter = (event: KeyboardEvent) => {
    const isSubmitShortcut =
      event.key === "Enter" && (event.ctrlKey || event.metaKey)
    if (!isSubmitShortcut) return
    event.preventDefault()
    onSubmit()
  }

  const keepDraggedTextOutOfTheFileDrop = (event: DragEvent) => {
    const carriesFiles = event.dataTransfer.types.includes("Files")
    if (!carriesFiles) event.stopPropagation()
  }

  return (
    <div className="relative flex min-h-0 flex-1 border-t">
      <Textarea
        id={id}
        value={text}
        spellCheck={false}
        aria-describedby={isEmpty ? hintId : undefined}
        onChange={(event) => onEdit(event.target.value)}
        onKeyDown={submitOnCtrlEnter}
        onDrop={keepDraggedTextOutOfTheFileDrop}
        className={cn(
          BODY_TEXT,
          "field-sizing-fixed h-[38svh] min-h-52 resize-none rounded-none border-0 bg-transparent px-4 py-4 focus-visible:ring-0 sm:px-5 md:h-full md:min-h-0 md:text-[15px]"
        )}
      />
      {isEmpty && <EmptyDraftHint id={hintId} />}
    </div>
  )
}
