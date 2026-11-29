import { ArrowLeft, Printer } from "lucide-react"

import { Button } from "@/components/ui/button"
import type { Step } from "@/step"

import { Logo } from "./logo"

interface AppHeaderProps {
  step: Step
  onStartOver: () => void
  onEditDrafts: () => void
}

export function AppHeader({ step, onStartOver, onEditDrafts }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-10 shrink-0 border-b bg-background/90 backdrop-blur select-none print:hidden">
      <div className="mx-auto flex h-14 max-w-5xl items-center gap-2 px-4 sm:px-6">
        <button
          type="button"
          onClick={onStartOver}
          className="flex items-center gap-2.5 rounded-md font-semibold tracking-tight outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <Logo />
          Between Drafts
        </button>
        <div className="ml-auto flex gap-2">
          {step === "drafts" && (
            <Button variant="ghost" onClick={onStartOver}>
              <ArrowLeft aria-hidden />
              Start over
            </Button>
          )}
          {step === "result" && (
            <>
              <Button
                variant="ghost"
                aria-label="Print or save as PDF"
                onClick={() => window.print()}
              >
                <Printer aria-hidden />
                <span className="hidden sm:inline">Print / PDF</span>
              </Button>
              <Button variant="outline" onClick={onEditDrafts}>
                <ArrowLeft aria-hidden />
                Edit drafts
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
