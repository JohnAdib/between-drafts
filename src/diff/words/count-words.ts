const WORD = /[\p{L}\p{N}]+/gu

export interface WordCounts {
  total: number
  counts: Map<string, number>
}

export function countWords(text: string): WordCounts {
  const words = text.toLowerCase().match(WORD) ?? []
  const counts = new Map<string, number>()
  for (const word of words) counts.set(word, (counts.get(word) ?? 0) + 1)
  return { total: words.length, counts }
}
