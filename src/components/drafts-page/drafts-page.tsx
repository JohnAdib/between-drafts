import type { Side } from "@/drafts"
import type { DraftsController } from "@/hooks"
import { CompareBar } from "./compare-bar"
import { DraftPanel } from "./draft-panel"
import { DraftsToolbar } from "./drafts-toolbar"

const SIDES: Side[] = ["original", "revised"]
const SIDE_LABEL: Record<Side, string> = {
  original: "Original",
  revised: "Revised",
}

interface DraftsPageProps {
  controller: DraftsController
  onCompare: () => void
}

export function DraftsPage({ controller, onCompare }: DraftsPageProps) {
  const { drafts } = controller
  const bothBlank =
    drafts.original.text.trim() === "" && drafts.revised.text.trim() === ""
  const nothingLoaded =
    drafts.original.text === "" &&
    drafts.revised.text === "" &&
    !drafts.original.fileName &&
    !drafts.revised.fileName

  const compare = () => {
    if (!bothBlank) onCompare()
  }

  return (
    <section
      aria-labelledby="drafts-heading"
      className="flex min-h-0 flex-1 flex-col gap-4"
    >
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2 motion-safe:animate-rise">
        <div>
          <h1
            id="drafts-heading"
            className="text-2xl font-semibold tracking-tight"
          >
            The two drafts
          </h1>
          <p className="mt-1 text-muted-foreground">
            The earlier draft goes first, the later one second.
          </p>
        </div>
        <DraftsToolbar
          disabled={nothingLoaded}
          onSwap={controller.swap}
          onClear={controller.clear}
        />
      </div>

      <div
        className="grid min-h-0 flex-1 gap-3 motion-safe:animate-rise md:grid-cols-2 md:grid-rows-[minmax(0,1fr)]"
        style={{ animationDelay: "120ms" }}
      >
        {SIDES.map((side) => (
          <DraftPanel
            key={side}
            label={SIDE_LABEL[side]}
            draft={drafts[side]}
            onEdit={(text) => controller.edit(side, text)}
            onLoadFile={(text, fileName) =>
              controller.loadFile(side, text, fileName)
            }
            onSubmit={compare}
          />
        ))}
      </div>

      <CompareBar disabled={bothBlank} onCompare={compare} />
    </section>
  )
}
