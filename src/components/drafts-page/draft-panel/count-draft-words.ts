const HEADING_MARKS_ONLY = /^#+$/

export const countDraftWords = (text: string) =>
  (text.match(/\S+/g) ?? []).filter((word) => !HEADING_MARKS_ONLY.test(word))
    .length
