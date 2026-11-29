import { CircleCheck } from "lucide-react"

interface ViewedProgressProps {
  viewed: number
  total: number
}

export function ViewedProgress({ viewed, total }: ViewedProgressProps) {
  const allViewed = viewed === total
  return (
    <div className="w-full space-y-1.5 text-sm text-muted-foreground sm:w-44 print:hidden">
      <p
        aria-live="polite"
        className="flex items-center gap-1.5 tabular-nums sm:justify-end"
      >
        {allViewed && (
          <CircleCheck
            aria-hidden
            className="size-4 text-added-ink motion-safe:animate-pop"
          />
        )}
        {allViewed ? `All ${total} viewed` : `${viewed} of ${total} viewed`}
      </p>
      <div aria-hidden className="h-1.5 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-added-ink/70 transition-[width] duration-300 ease-out motion-reduce:transition-none"
          style={{ width: `${(viewed / total) * 100}%` }}
        />
      </div>
    </div>
  )
}
