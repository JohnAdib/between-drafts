import { useReducer } from "react"

import { type Drafts, draftsReducer, emptyDrafts, type Side } from "@/drafts"
import type { Example } from "@/examples"

export interface DraftsController {
  drafts: Drafts
  edit: (side: Side, text: string) => void
  loadFile: (side: Side, text: string, fileName: string) => void
  loadExample: (example: Example) => void
  swap: () => void
  clear: () => void
}

export function useDrafts(): DraftsController {
  const [drafts, dispatch] = useReducer(draftsReducer, undefined, emptyDrafts)

  return {
    drafts,
    edit: (side, text) => dispatch({ type: "edit", side, text }),
    loadFile: (side, text, fileName) =>
      dispatch({ type: "loadFile", side, text, fileName }),
    loadExample: (example) => dispatch({ type: "loadExample", example }),
    swap: () => dispatch({ type: "swap" }),
    clear: () => dispatch({ type: "clear" }),
  }
}
