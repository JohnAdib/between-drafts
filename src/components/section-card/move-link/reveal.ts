const PULSE_MS = 900
const PULSES = 2
const DELAY_UNTIL_SCROLL_ARRIVES_MS = 250
const PULSE_SCALE = 1.012

export function reveal(elementId: string) {
  const target = document.getElementById(elementId)
  if (!target) return
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches

  target.scrollIntoView({
    behavior: prefersReducedMotion ? "auto" : "smooth",
    block: "center",
  })
  target.focus({ preventScroll: true })

  const ringColour =
    getComputedStyle(target).getPropertyValue("--color-moved-ink")
  const ring = (offset: number, visible: boolean) => ({
    outline: `2px solid ${visible ? ringColour : "transparent"}`,
    outlineOffset: `${offset}px`,
  })
  target.animate?.(
    [
      { ...ring(0, true), scale: 1 },
      { ...ring(5, true), scale: prefersReducedMotion ? 1 : PULSE_SCALE },
      { ...ring(0, false), scale: 1 },
    ],
    {
      duration: PULSE_MS,
      iterations: PULSES,
      delay: prefersReducedMotion ? 0 : DELAY_UNTIL_SCROLL_ARRIVES_MS,
      easing: "ease-out",
    }
  )
}
