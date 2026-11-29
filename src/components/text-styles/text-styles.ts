const WASH = "rounded-sm box-decoration-clone px-0.5"

export const CHANGED_TEXT = {
  delete: {
    ink: "text-removed-ink line-through decoration-removed-ink/40",
    wash: `${WASH} bg-removed-wash`,
  },
  insert: {
    ink: "text-added-ink no-underline forced-colors:underline",
    wash: `${WASH} bg-added-wash`,
  },
}

export const DELETED_TEXT = `${CHANGED_TEXT.delete.wash} ${CHANGED_TEXT.delete.ink}`

export const INSERTED_TEXT = `${CHANGED_TEXT.insert.wash} ${CHANGED_TEXT.insert.ink}`

export const BODY_TEXT =
  "text-[15px] leading-7 wrap-anywhere whitespace-pre-wrap"
