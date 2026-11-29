import { useLayoutEffect, useRef, useState } from "react"

import { Slide } from "@/components/slide"
import type { Section } from "@/diff"
import { plural } from "@/helpers"

import { UnchangedCard } from "./unchanged-card"

interface UnchangedRunProps {
  sections: Section[]
  label?: string
}

export function UnchangedRun({ sections, label }: UnchangedRunProps) {
  const [open, setOpen] = useState(false)
  const [everOpened, setEverOpened] = useState(false)
  const foldedLine = useRef<HTMLButtonElement>(null)
  const openedList = useRef<HTMLOListElement>(null)
  const count = sections.length

  useLayoutEffect(() => {
    if (!everOpened) return
    const nowShowing = open ? openedList : foldedLine
    nowShowing.current?.focus({ preventScroll: true })
  }, [open, everOpened])

  const openRun = () => {
    setEverOpened(true)
    setOpen(true)
  }

  return (
    <div>
      <Slide open={!open}>
        <button
          ref={foldedLine}
          type="button"
          onClick={openRun}
          className="block min-h-10 w-full rounded-lg px-4 text-sm text-muted-foreground transition-colors outline-none select-none hover:bg-foreground/4 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset print:min-h-0 print:text-xs"
        >
          {label ?? `${plural(count, "more section")}...`}
        </button>
      </Slide>
      {everOpened && (
        <Slide open={open} slidesInWhenMounted>
          <ol
            ref={openedList}
            tabIndex={-1}
            aria-label={plural(count, "unchanged section")}
            className="space-y-3 rounded-lg p-px outline-none focus-visible:ring-3 focus-visible:ring-ring/50 print:space-y-2 print:focus-visible:ring-0"
          >
            {sections.map((section, index) => (
              <li key={index}>
                <UnchangedCard
                  section={section}
                  onHide={() => setOpen(false)}
                />
              </li>
            ))}
          </ol>
        </Slide>
      )}
    </div>
  )
}
