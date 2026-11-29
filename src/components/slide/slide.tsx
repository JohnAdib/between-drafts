import { cn } from "cn"
import type { ReactNode } from "react"

interface SlideProps {
  open: boolean
  slidesInWhenMounted?: boolean
  printsWhenClosed?: boolean
  children: ReactNode
}

export function Slide({
  open,
  slidesInWhenMounted = false,
  printsWhenClosed = false,
  children,
}: SlideProps) {
  const leftOffPaper = !open && !printsWhenClosed
  return (
    <div
      className={cn(
        "grid duration-300 ease-out motion-reduce:transition-none print:visible print:block print:opacity-100",
        open
          ? "grid-rows-[1fr] opacity-100 transition-[grid-template-rows,opacity]"
          : "invisible grid-rows-[0fr] opacity-0 transition-[grid-template-rows,opacity,visibility]",
        slidesInWhenMounted && "starting:grid-rows-[0fr] starting:opacity-0",
        leftOffPaper && "print:hidden"
      )}
    >
      <div
        inert={leftOffPaper}
        className="min-h-0 overflow-hidden print:overflow-visible"
      >
        {children}
      </div>
    </div>
  )
}
