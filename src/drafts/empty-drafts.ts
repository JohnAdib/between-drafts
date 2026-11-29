import type { Draft, Drafts } from "./draft"

const EMPTY_DRAFT: Draft = { text: "", fileName: null }

export const emptyDrafts = (): Drafts => ({
  original: EMPTY_DRAFT,
  revised: EMPTY_DRAFT,
  isUntouchedExample: false,
})
