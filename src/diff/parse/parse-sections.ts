import type { Section } from "@/diff/model"

const HEADING_LINE = /^ {0,3}(#+)(.*)$/s
const CLOSING_HEADING_MARKS = /(^|\s)#+\s*$/
const LINE_BREAK = /\r\n|\r|\n/
const FINAL_LINE_BREAK = /(\r\n|\r|\n)$/
const BYTE_ORDER_MARK = 0xfeff

const isBlank = (line: string) => line.trim() === ""

const withoutByteOrderMark = (text: string) =>
  text.charCodeAt(0) === BYTE_ORDER_MARK ? text.slice(1) : text

function bodyWithoutSeparatorLines(lines: string[]): string {
  const start = lines.length > 0 && isBlank(lines[0]) ? 1 : 0
  const endsWithSeparator =
    lines.length > start && isBlank(lines[lines.length - 1])
  const end = endsWithSeparator ? lines.length - 1 : lines.length
  const kept = lines.slice(start, end)
  const onlyBlankLines = kept.length > 0 && kept.every(isBlank)
  return kept.join("\n") + (onlyBlankLines ? "\n" : "")
}

export function parseSections(text: string): Section[] {
  const sections: Section[] = []
  let level = 0
  let title = ""
  let lines: string[] = []

  const closeSection = () => {
    const body = bodyWithoutSeparatorLines(lines)
    const isEmptyPreamble = level === 0 && isBlank(body)
    if (!isEmptyPreamble) sections.push({ level, title, body })
  }

  const content = withoutByteOrderMark(text).replace(FINAL_LINE_BREAK, "")
  for (const line of content.split(LINE_BREAK)) {
    const heading = HEADING_LINE.exec(line)
    if (!heading) {
      lines.push(line)
      continue
    }
    closeSection()
    level = heading[1].length
    title = heading[2].replace(CLOSING_HEADING_MARKS, "").trim()
    lines = []
  }
  closeSection()
  return sections
}
