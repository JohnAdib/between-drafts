import type { Draft, Drafts } from "./draft"
import type { DraftsAction } from "./drafts-action"
import { emptyDrafts } from "./empty-drafts"

const typedText = (text: string): Draft => ({ text, fileName: null })

export function draftsReducer(drafts: Drafts, action: DraftsAction): Drafts {
  switch (action.type) {
    case "edit":
      return {
        ...drafts,
        [action.side]: typedText(action.text),
        isUntouchedExample: false,
      }
    case "loadFile":
      return {
        ...drafts,
        [action.side]: { text: action.text, fileName: action.fileName },
        isUntouchedExample: false,
      }
    case "loadExample":
      return {
        original: typedText(action.example.original),
        revised: typedText(action.example.revised),
        isUntouchedExample: true,
      }
    case "swap":
      return {
        original: drafts.revised,
        revised: drafts.original,
        isUntouchedExample: false,
      }
    case "clear":
      return emptyDrafts()
  }
}
