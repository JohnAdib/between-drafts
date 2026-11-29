import { ArrowDown, ArrowUp } from "lucide-react"
import type { ReactNode } from "react"

import type { MoveDirection } from "@/diff"

import { reveal } from "./reveal"

interface MoveLinkProps {
  targetId: string
  scrollsTowards: MoveDirection
  screenReaderDestination: string
  children: ReactNode
}

export function MoveLink({
  targetId,
  scrollsTowards,
  screenReaderDestination,
  children,
}: MoveLinkProps) {
  const Arrow = scrollsTowards === "up" ? ArrowUp : ArrowDown
  return (
    <a
      href={`#${targetId}`}
      onClick={(event) => {
        event.preventDefault()
        reveal(targetId)
      }}
      className="rounded-sm wrap-anywhere text-moved-ink underline decoration-moved-ink/40 underline-offset-4 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-moved-ink/50 print:no-underline"
    >
      {children}
      <span className="sr-only">. Go to {screenReaderDestination}</span>
      <Arrow
        aria-hidden
        className="ml-0.5 inline size-3.5 align-[-2px] print:hidden"
      />
    </a>
  )
}
