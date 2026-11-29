import { plural } from "@/helpers"

import { type WhitespaceKind, whitespaceKinds } from "./whitespace-kinds"

const NAME_OF: Record<WhitespaceKind, string> = {
  space: "space",
  "non-breaking space": "non-breaking space",
  tab: "tab",
  break: "line break",
}

interface Run {
  kind: WhitespaceKind
  count: number
}

export function describeWhitespace(text: string): string {
  const runs: Run[] = []
  for (const kind of whitespaceKinds(text)) {
    const last = runs.at(-1)
    if (last?.kind === kind) last.count++
    else runs.push({ kind, count: 1 })
  }
  return runs.map(({ kind, count }) => plural(count, NAME_OF[kind])).join(", ")
}
