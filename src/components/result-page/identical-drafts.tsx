import { CircleCheck } from "lucide-react"
import type { Section } from "@/diff"
import { plural } from "@/helpers"
import { UnchangedRun } from "./unchanged-run"

interface IdenticalDraftsProps {
  sections: Section[]
}

export function IdenticalDrafts({ sections }: IdenticalDraftsProps) {
  const count = sections.length
  return (
    <div
      className="mt-6 space-y-3 motion-safe:animate-rise"
      style={{ animationDelay: "60ms" }}
    >
      <div className="rounded-lg bg-added-tint px-6 py-12 text-center text-added-ink ring-1 ring-added-line select-none">
        <CircleCheck className="mx-auto size-9" aria-hidden />
        <p className="mt-3 text-lg font-medium">
          These two drafts are the same
        </p>
        <p className="mt-1 text-sm">
          {count === 1
            ? "The one section matches"
            : `All ${count} sections match`}{" "}
          in wording and in the spacing of their text.
        </p>
      </div>
      <UnchangedRun
        sections={sections}
        label={`Show the ${plural(count, "section")}`}
      />
    </div>
  )
}
