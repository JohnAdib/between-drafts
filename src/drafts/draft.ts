export type Side = "original" | "revised"

export interface Draft {
  text: string
  fileName: string | null
}

export interface Drafts {
  original: Draft
  revised: Draft
  isUntouchedExample: boolean
}
