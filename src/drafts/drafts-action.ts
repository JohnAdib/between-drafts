import type { Example } from "@/examples"

import type { Side } from "./draft"

interface EditDraft {
  type: "edit"
  side: Side
  text: string
}

interface LoadFile {
  type: "loadFile"
  side: Side
  text: string
  fileName: string
}

interface LoadExample {
  type: "loadExample"
  example: Example
}

interface SwapDrafts {
  type: "swap"
}

interface ClearDrafts {
  type: "clear"
}

export type DraftsAction =
  | EditDraft
  | LoadFile
  | LoadExample
  | SwapDrafts
  | ClearDrafts
