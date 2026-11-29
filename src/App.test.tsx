import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { App } from "./App"

type Side = "Original" | "Revised"

beforeEach(() => {
  vi.spyOn(window, "scrollTo").mockImplementation(() => {})
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const button = (name: string | RegExp) => screen.getByRole("button", { name })

const press = (name: string | RegExp) => fireEvent.click(button(name))

const draft = (side: Side) => screen.getByLabelText<HTMLTextAreaElement>(side)

const type = (side: Side, text: string) =>
  fireEvent.change(draft(side), { target: { value: text } })

const sectionTitles = () =>
  screen
    .getAllByRole("heading", { level: 2 })
    .map((heading) => heading.textContent)

const textOfEach = (container: HTMLElement, tag: "ins" | "del") =>
  [...container.querySelectorAll(tag)].map((element) => element.textContent)

function compareExample(name: RegExp) {
  const { container } = render(<App />)
  press(name)
  press("Compare drafts")
  return container
}

function compareOwnDrafts(original: string, revised: string) {
  const { container } = render(<App />)
  press(/^Compare your own drafts/)
  type("Original", original)
  type("Revised", revised)
  press("Compare drafts")
  return container
}

function chooseFile(side: Side, file: File) {
  const picker = draft(side)
    .closest("[data-slot=card]")
    ?.querySelector("input[type=file]")
  if (!picker) throw new Error(`no file picker for ${side}`)
  fireEvent.change(picker, { target: { files: [file] } })
}

describe("App: choosing what to compare", () => {
  it("offers your own drafts and four examples on the first page", () => {
    render(<App />)
    expect(button(/^Compare your own drafts/)).toBeTruthy()
    expect(screen.getAllByRole("listitem")).toHaveLength(4)
  })

  it("loads an example into both drafts", () => {
    render(<App />)
    press(/^Short example/)
    expect(draft("Original").value).toContain("# Deleted Header")
    expect(draft("Revised").value).toContain("# New Header")
    expect(screen.getAllByText(/^4 sections, /)).toHaveLength(2)
  })

  it("clears an untouched example when you choose your own drafts instead", () => {
    render(<App />)
    press(/^Short example/)
    press("Start over")
    press(/^Compare your own drafts/)
    expect(draft("Original").value).toBe("")
    expect(draft("Revised").value).toBe("")
  })

  it("keeps an example you edited when you choose your own drafts", () => {
    render(<App />)
    press(/^Short example/)
    type("Original", "# Mine\nmy own text")
    press("Start over")
    press(/^Compare your own drafts/)
    expect(draft("Original").value).toBe("# Mine\nmy own text")
  })

  it("swaps the two drafts, then clears them both", () => {
    render(<App />)
    press(/^Compare your own drafts/)
    type("Original", "# A\nfirst")
    type("Revised", "# A\nsecond")
    press("Swap")
    expect(draft("Original").value).toBe("# A\nsecond")
    expect(draft("Revised").value).toBe("# A\nfirst")
    press("Clear")
    expect(draft("Original").value).toBe("")
    expect(draft("Revised").value).toBe("")
  })

  it("keeps Compare disabled while both drafts are blank", () => {
    render(<App />)
    press(/^Compare your own drafts/)
    expect(button("Compare drafts")).toHaveProperty("disabled", true)
    type("Revised", "# A\ntext")
    expect(button("Compare drafts")).toHaveProperty("disabled", false)
  })
})

describe("App: the result", () => {
  it("shows the short example as modified, added, two sections folded, removed", () => {
    compareExample(/^Short example/)
    expect(sectionTitles()).toEqual([
      "Header That Has Updated Content",
      "[+] New Header",
      "[-] Deleted Header",
    ])
    expect(button("2 more sections...")).toBeTruthy()
    expect(
      screen.getAllByRole("listitem").map((item) => item.textContent)
    ).toEqual(
      expect.arrayContaining([
        "1 modified",
        "1 added",
        "1 removed",
        "2 unchanged",
      ])
    )
  })

  it("marks the replaced words of a modified section as deleted and inserted", () => {
    const page = compareExample(/^Short example/)
    expect(textOfEach(page, "del")).toEqual([
      "edits",
      "tracked doc",
      "inline editing TBD",
    ])
    expect(textOfEach(page, "ins")).toEqual([
      "changes",
      "redlined document",
      "web UI",
    ])
  })

  it("opens a folded run of unchanged sections and folds it again", () => {
    compareExample(/^Short example/)
    press("2 more sections...")
    expect(sectionTitles()).toContain("Header That Remains Unchanged")
    expect(button("2 more sections...").closest("[inert]")).not.toBeNull()

    fireEvent.click(screen.getAllByRole("button", { name: "Hide" })[0])
    expect(button("2 more sections...").closest("[inert]")).toBeNull()
  })

  it("counts a section as viewed when its Viewed button is pressed", () => {
    compareExample(/^Short example/)
    expect(screen.getByText("0 of 3 viewed")).toBeTruthy()
    const [firstViewed] = screen.getAllByRole("button", { name: "Viewed" })
    fireEvent.click(firstViewed)
    expect(screen.getByText("1 of 3 viewed")).toBeTruthy()
    expect(firstViewed.getAttribute("aria-pressed")).toBe("true")
  })

  it("links both places of every moved section in the policy example", () => {
    const page = compareExample(/^Remote work policy/)
    const oldPlaces = screen.getAllByText("Moved from here")
    const newPlaces = screen.getAllByText(/^Moved here/)
    expect(oldPlaces.length).toBeGreaterThan(0)
    expect(newPlaces).toHaveLength(oldPlaces.length)

    const links = [...page.querySelectorAll("a[href^='#move-']")]
    expect(links).toHaveLength(oldPlaces.length * 2)
    for (const link of links) {
      const targetId = link.getAttribute("href")?.slice(1) ?? ""
      expect(document.getElementById(targetId)).not.toBeNull()
    }
  })

  it("draws a change that is only spacing as marks, named for a screen reader", () => {
    const page = compareOwnDrafts("# A\none two", "# A\none  two")
    expect(textOfEach(page, "del")).toEqual(["1 space· "])
    expect(textOfEach(page, "ins")).toEqual(["2 spaces··  "])
  })

  it("says the two drafts are the same when nothing differs", () => {
    compareOwnDrafts("# A\nsame text", "# A\nsame text")
    expect(screen.getByText("These two drafts are the same")).toBeTruthy()
    expect(screen.getByText("No differences")).toBeTruthy()
  })

  it("refuses drafts with more sections than it can compare, and says so", () => {
    compareOwnDrafts("# S\n".repeat(4001), "")
    expect(screen.getByText("Too many sections to compare here.")).toBeTruthy()
  })

  it("returns to the drafts with their text kept", () => {
    compareOwnDrafts("# A\nold", "# A\nnew")
    press("Edit drafts")
    expect(draft("Original").value).toBe("# A\nold")
    expect(draft("Revised").value).toBe("# A\nnew")
  })

  it("compares on Ctrl + Enter from a draft", () => {
    render(<App />)
    press(/^Compare your own drafts/)
    type("Original", "# A\nold")
    fireEvent.keyDown(draft("Original"), { key: "Enter", ctrlKey: true })
    expect(screen.getByRole("heading", { name: "Diffs" })).toBeTruthy()
  })
})

describe("App: loading a file", () => {
  it("loads a chosen .txt file into its draft and shows the file name", async () => {
    render(<App />)
    press(/^Compare your own drafts/)
    chooseFile(
      "Revised",
      new File(["# A\nfrom a file"], "later.txt", { type: "text/plain" })
    )
    expect(await screen.findByText("later.txt")).toBeTruthy()
    expect(draft("Revised").value).toBe("# A\nfrom a file")
  })

  it("refuses a file that is not .txt and leaves the draft as it was", async () => {
    render(<App />)
    press(/^Compare your own drafts/)
    type("Original", "# A\ntyped")
    chooseFile(
      "Original",
      new File(["%PDF"], "scan.pdf", { type: "application/pdf" })
    )
    expect((await screen.findByRole("alert")).textContent).toContain(
      "Only .txt files up to 1 MB can be loaded."
    )
    expect(draft("Original").value).toBe("# A\ntyped")
  })
})
