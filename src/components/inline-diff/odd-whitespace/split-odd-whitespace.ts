const PARAGRAPH_BREAK_LENGTH = 2
const WORDS_LINE_BREAKS_AND_OTHER_WHITESPACE = /\n+|[^\S\n]+|\S+/g

interface TextPart {
  text: string
  odd: boolean
}

export const isWhitespace = (text: string) => text !== "" && text.trim() === ""

const isWord = (text: string) => text.trim() !== ""

export function splitOddWhitespace(
  text: string,
  characterBefore: string,
  characterAfter: string
): TextPart[] {
  if (isWhitespace(text)) return [{ text, odd: true }]

  const tokens = text.match(WORDS_LINE_BREAKS_AND_OTHER_WHITESPACE) ?? []
  const parts: TextPart[] = []
  tokens.forEach((token, index) => {
    const previous = tokens[index - 1] ?? characterBefore
    const next = tokens[index + 1] ?? characterAfter
    const singleSpaceBetweenWords =
      token === " " && isWord(previous) && isWord(next)
    const blankLinesBeyondAParagraphBreak =
      token.startsWith("\n") && token.length > PARAGRAPH_BREAK_LENGTH
    const odd =
      isWhitespace(token) &&
      (token.startsWith("\n")
        ? blankLinesBeyondAParagraphBreak
        : !singleSpaceBetweenWords)

    const last = parts.at(-1)
    if (last && last.odd === odd) last.text += token
    else parts.push({ text: token, odd })
  })
  return parts
}
