import { cn } from "cn"
import { useId, useMemo } from "react"

import { Card } from "@/components/ui/card"
import { parseSections } from "@/diff"
import type { Draft } from "@/drafts"
import { plural } from "@/helpers"
import { useTxtFileDrop } from "@/hooks"

import { countDraftWords } from "./count-draft-words"
import { DraftPanelHeader } from "./draft-panel-header"
import { DraftTextArea } from "./draft-text-area"

interface DraftPanelProps {
  label: string
  draft: Draft
  onEdit: (text: string) => void
  onLoadFile: (text: string, fileName: string) => void
  onSubmit: () => void
}

export function DraftPanel({
  label,
  draft,
  onEdit,
  onLoadFile,
  onSubmit,
}: DraftPanelProps) {
  const textAreaId = useId()
  const fileDrop = useTxtFileDrop(onLoadFile)
  const sectionCount = useMemo(
    () => parseSections(draft.text).length,
    [draft.text]
  )

  const editText = (text: string) => {
    fileDrop.dismissRefusal()
    onEdit(text)
  }

  return (
    <Card
      {...fileDrop.getRootProps()}
      className={cn(
        "relative h-full min-h-0 gap-0 rounded-lg py-0 text-base transition-shadow focus-within:ring-foreground/25",
        fileDrop.isDraggingFile && "ring-2 ring-moved-ink/60"
      )}
    >
      <input {...fileDrop.getInputProps()} />
      <DraftPanelHeader
        label={label}
        textAreaId={textAreaId}
        fileName={draft.fileName}
        onChooseFile={fileDrop.openFilePicker}
      />
      {fileDrop.fileWasRefused && (
        <p
          role="alert"
          className="border-t border-removed-line bg-removed-tint px-4 py-1.5 text-xs font-medium text-removed-ink sm:px-5"
        >
          Only .txt files up to 1 MB can be loaded. Your text was left as it
          was.
        </p>
      )}
      <DraftTextArea
        id={textAreaId}
        text={draft.text}
        onEdit={editText}
        onSubmit={onSubmit}
      />
      <p className="border-t px-4 py-2 text-xs text-muted-foreground sm:px-5">
        {plural(sectionCount, "section")},{" "}
        {plural(countDraftWords(draft.text), "word")}
      </p>
      {fileDrop.isDraggingFile && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center bg-moved-tint/95 text-sm font-medium text-moved-ink">
          Drop to {draft.text === "" ? "load into" : "replace"} {label}
        </div>
      )}
    </Card>
  )
}
