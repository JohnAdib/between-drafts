import { PencilLine } from "lucide-react"

import { type Example, examples } from "@/examples"

import { StartChoice } from "./start-choice"

interface StartPageProps {
  onOwnDrafts: () => void
  onExample: (example: Example) => void
}

export function StartPage({ onOwnDrafts, onExample }: StartPageProps) {
  return (
    <section aria-labelledby="start-heading">
      <div className="max-w-2xl motion-safe:animate-rise">
        <h1
          id="start-heading"
          className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
        >
          See what changed between two drafts
        </h1>
        <p className="mt-4 text-lg text-pretty text-muted-foreground">
          Give it two versions of a document. It lines them up section by
          section and shows what was edited, added, removed, renamed or moved,
          down to a single space. Your text stays in this browser.
        </p>
      </div>

      <div
        className="mt-8 motion-safe:animate-rise"
        style={{ animationDelay: "80ms" }}
      >
        <StartChoice
          onClick={onOwnDrafts}
          title="Compare your own drafts"
          description="Paste two texts, or load two .txt files."
          icon={<PencilLine className="size-5" aria-hidden />}
          primary
        />
      </div>

      <div
        className="mt-8 motion-safe:animate-rise"
        style={{ animationDelay: "160ms" }}
      >
        <h2 className="text-sm font-medium text-muted-foreground">
          Or start from an example
        </h2>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {examples.map((example) => (
            <li key={example.name} className="flex">
              <StartChoice
                onClick={() => onExample(example)}
                title={example.name}
                description={example.description}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
