import { diffWordsWithSpace } from "diff"

import type { Segment } from "@/diff/model"

interface WordChange {
  added?: boolean
  removed?: boolean
  value: string
}

interface Edit {
  deleted: string
  inserted: string
}

const isReplacement = (edit: Edit | null): edit is Edit =>
  edit !== null && edit.deleted !== "" && edit.inserted !== ""

const replacementStartsAt = (changes: WordChange[], index: number) =>
  Boolean(changes[index]?.removed) && Boolean(changes[index + 1]?.added)

export function diffInline(before: string, after: string): Segment[] {
  const segments: Segment[] = []
  let edit: Edit | null = null
  let spaceInsideReplacedPhrase = false

  const closeEdit = () => {
    if (edit?.deleted) segments.push({ op: "delete", text: edit.deleted })
    if (edit?.inserted) segments.push({ op: "insert", text: edit.inserted })
    edit = null
  }

  const appendUnchanged = (text: string) => {
    const last = segments.at(-1)
    if (last?.op === "equal") last.text += text
    else segments.push({ op: "equal", text })
  }

  const changes: WordChange[] = diffWordsWithSpace(before, after)
  changes.forEach((change, index) => {
    if (change.added || change.removed) {
      if (spaceInsideReplacedPhrase && edit) {
        edit.deleted += " "
        edit.inserted += " "
        spaceInsideReplacedPhrase = false
      }
      edit ??= { deleted: "", inserted: "" }
      if (change.removed) edit.deleted += change.value
      else edit.inserted += change.value
      return
    }

    const joinsTwoReplacements =
      change.value === " " &&
      isReplacement(edit) &&
      replacementStartsAt(changes, index + 1)
    if (joinsTwoReplacements) {
      spaceInsideReplacedPhrase = true
      return
    }
    closeEdit()
    appendUnchanged(change.value)
  })
  closeEdit()
  return segments
}
