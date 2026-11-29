export type WhitespaceKind = "space" | "non-breaking space" | "tab" | "break"

const NON_BREAKING_SPACE = String.fromCharCode(0xa0)

export function whitespaceKinds(text: string): WhitespaceKind[] {
  return Array.from(text, (character) => {
    if (character === "\n") return "break"
    if (character === "\t") return "tab"
    return character === NON_BREAKING_SPACE ? "non-breaking space" : "space"
  })
}
