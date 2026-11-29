import type { Segment } from "@/diff"

export function neighbourOf(
  segments: Segment[],
  index: number,
  direction: 1 | -1
): string {
  const { op } = segments[index]
  let at = index + direction
  while (at >= 0 && at < segments.length) {
    const candidate = segments[at]
    const isInTheSameDraft = candidate.op === "equal" || candidate.op === op
    if (isInTheSameDraft) {
      return candidate.text.at(direction === 1 ? 0 : -1) ?? ""
    }
    at += direction
  }
  return ""
}
