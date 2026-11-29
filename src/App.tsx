import { cn } from "cn"
import { useEffect, useRef, useState } from "react"

import { AppHeader } from "@/components/app-header"
import { DraftsPage } from "@/components/drafts-page"
import { ResultPage } from "@/components/result-page"
import { StartPage } from "@/components/start-page"
import { TooltipProvider } from "@/components/ui/tooltip"
import type { Example } from "@/examples"
import { useDrafts } from "@/hooks"

import type { Step } from "./step"

const TOOLTIP_DELAY_MS = 100

export function App() {
  const controller = useDrafts()
  const [step, setStep] = useState<Step>("start")
  const main = useRef<HTMLElement>(null)
  const stepOnLastRender = useRef(step)
  const { original, revised, isUntouchedExample } = controller.drafts

  const show = (next: Step) => {
    setStep(next)
    window.scrollTo(0, 0)
  }

  useEffect(() => {
    const stepChanged = stepOnLastRender.current !== step
    if (stepChanged) main.current?.focus({ preventScroll: true })
    stepOnLastRender.current = step
  }, [step])

  const compareOwnDrafts = () => {
    if (isUntouchedExample) controller.clear()
    show("drafts")
  }

  const startFromExample = (example: Example) => {
    controller.loadExample(example)
    show("drafts")
  }

  return (
    <div
      className={cn(
        "flex min-h-svh flex-col print:block print:min-h-0",
        step === "drafts" && "md:h-svh md:min-h-[36rem]"
      )}
    >
      <AppHeader
        step={step}
        onStartOver={() => show("start")}
        onEditDrafts={() => show("drafts")}
      />
      <main
        ref={main}
        tabIndex={-1}
        className={cn(
          "mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col px-4 py-6 outline-none sm:px-6 sm:py-8 print:block print:max-w-none print:p-0",
          step === "start" && "sm:py-14"
        )}
      >
        {step === "start" && (
          <StartPage
            onOwnDrafts={compareOwnDrafts}
            onExample={startFromExample}
          />
        )}
        {step === "drafts" && (
          <DraftsPage
            controller={controller}
            onCompare={() => show("result")}
          />
        )}
        {step === "result" && (
          <TooltipProvider delayDuration={TOOLTIP_DELAY_MS}>
            <ResultPage original={original} revised={revised} />
          </TooltipProvider>
        )}
      </main>
    </div>
  )
}
