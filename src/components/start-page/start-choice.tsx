import { cn } from "cn"
import { ArrowRight } from "lucide-react"
import type { ReactNode } from "react"

interface StartChoiceProps {
  title: string
  description: string
  icon?: ReactNode
  primary?: boolean
  onClick: () => void
}

export function StartChoice({
  title,
  description,
  icon,
  primary = false,
  onClick,
}: StartChoiceProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group flex w-full items-center gap-4 rounded-lg p-4 text-left ring-1 transition duration-200 ease-out outline-none hover:shadow-lg hover:shadow-foreground/10 focus-visible:ring-3 focus-visible:ring-ring/50 active:shadow-none motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0 sm:p-5",
        primary
          ? "bg-primary text-primary-foreground ring-primary hover:bg-primary/90"
          : "bg-card ring-foreground/10 hover:ring-foreground/30"
      )}
    >
      {icon}
      <span className="min-w-0 flex-1">
        <span className="block font-medium">{title}</span>
        <span
          className={cn(
            "mt-1 block text-sm",
            primary ? "text-primary-foreground/80" : "text-muted-foreground"
          )}
        >
          {description}
        </span>
      </span>
      <ArrowRight
        className="size-4 shrink-0 opacity-60 transition duration-200 ease-out group-hover:translate-x-1 group-hover:opacity-100"
        aria-hidden
      />
    </button>
  )
}
