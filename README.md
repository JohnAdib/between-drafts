# Between Drafts

Compare two drafts of a document, section by section. Give it two texts and it shows which sections were modified, added, removed, renamed or moved, with every changed word marked, down to a single space. It runs entirely in your browser; nothing is uploaded.

[![CI](https://github.com/JohnAdib/between-drafts/actions/workflows/ci.yml/badge.svg)](https://github.com/JohnAdib/between-drafts/actions/workflows/ci.yml)

**[Try it live](https://johnadib.github.io/between-drafts/)**

![Two drafts of a services agreement compared](docs/images/result.jpg)

## What it does

- **Section by section.** A line that starts with `#` begins a section. Each changed section gets a card; runs of unchanged sections fold into one line.
- **Word by word.** Inside a changed section, removed words are struck through in red and added words are green.
- **Moves and renames.** A section that changed place is shown at both places and linked. A heading that was reworded is shown as renamed, not as deleted and added again, when the text under it stayed mostly the same and is long enough to tell.
- **Whitespace counts.** A change nothing else would show (a doubled space, a tab, an extra blank line) is drawn as a mark, because in a contract it can matter.
- **Made for working through.** Mark sections as viewed, fold what you have dealt with, and print the result or save it as a PDF.
- **Private.** The comparison is plain TypeScript that runs in the page. There is no server.

## How to use it

It takes three steps.

### 1. Start

Bring your own two drafts, or pick one of four examples to see what the tool does.

![The start page: your own drafts, or one of four examples](docs/images/start.jpg)

| Example            | What it shows                                                                                 |
| ------------------ | --------------------------------------------------------------------------------------------- |
| Services agreement | A long contract with every kind of change, including a tab, a doubled space and a blank line. |
| Remote work policy | Sections put in a new order and two headings renamed.                                         |
| Short example      | Four short sections: one edited, one added, one removed, two untouched.                       |
| Spacing only       | The same words in both drafts; only spaces and line breaks differ.                            |

### 2. Add the two drafts

The earlier draft goes first, the later one second. On a wide screen they sit side by side and fill the window; on a phone the second goes under the first.

![The drafts page with both drafts filled in](docs/images/drafts.jpg)

| You can             | How                                                                |
| ------------------- | ------------------------------------------------------------------ |
| Type or paste       | Straight into either box.                                          |
| Load a file         | Drop a `.txt` file on a box, or press **Choose file**. Up to 1 MB. |
| Swap the two drafts | **Swap**.                                                          |
| Start again         | **Clear**.                                                         |
| Compare             | **Compare drafts**, or Ctrl + Enter from either box.               |

Any other file is refused with a message, and the text already there stays.

### 3. Read the result

One card per changed section, in reading order. A section that moved has two: its old place and its new one.

| You see                               | It means                                                                                                               |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| **Modified**                          | The same section with edited text. Removed words are struck through, added words are green.                            |
| **Added** `[+]` and **Removed** `[-]` | A section that exists in only one of the drafts.                                                                       |
| **Renamed**                           | The heading changed and the text under it stayed mostly the same. The old title is struck through next to the new one. |
| **Moved from here** / **Moved here**  | One section at its old and its new place. The small text beside each title is a link to the other place.               |
| **N more sections...**                | Sections that did not change. Click the line to open them; click a section's header to fold them back.                 |
| `·` `→` `↵`                           | A changed space, tab or line break. Point at a mark to read what it is.                                                |
| **Viewed**                            | Press it when you have dealt with a section. The section folds and the count at the top moves on.                      |

A section that moved, at both of its places:

![A moved section shown at its old place and its new place](docs/images/moved.jpg)

A comparison where only the spacing changed:

![Changes that are only spaces and line breaks, drawn as marks](docs/images/whitespace.jpg)

Two drafts that are the same:

![The message for two identical drafts](docs/images/identical.jpg)

**Print / PDF** prints the comparison or saves it as a PDF, with every changed section in full. Selecting the page with Ctrl + A picks up only the drafts' own words, so a copy has no badges or buttons in it.

## Getting started

You need Node 22 (22.13 or later), 24, or 26 or later, and pnpm 10.

```sh
pnpm install
pnpm dev      # start the app; open the address it prints
pnpm test     # run the 209 tests
pnpm lint     # check formatting and lint rules with Biome
pnpm format   # fix what Biome can fix
pnpm build    # type-check and build to dist/
pnpm bench    # time the comparison on two shapes of input
```

## Project structure

```
src/
  diff/              the comparison itself: plain TypeScript, no React
    model.ts         the data model: Section, Segment, SectionDiff
    heading.ts       when two sections carry the same heading
    parse/           text into sections
    pair/            pair sections in order (the scored table)
    moves/           link sections that moved, and describe each move
    words/           count words; diff the words inside a pair
    similarity/      how alike two bodies are
    summary/         counts, and unchanged runs folded for the screen
  drafts/            the two drafts as a reducer
  hooks/             React hooks that connect the screens to the comparison
  components/        one folder per component, with what only it needs
    start-page/      step 1
    drafts-page/     step 2, with the draft panel inside it
    result-page/     step 3, with its summary, progress and unchanged runs
    section-card/    one changed section, with the label and link of a move
    inline-diff/     a body with its changes marked, whitespace included
    ui/              shadcn/ui components, as generated
    ...
  helpers/           small functions used across the app
  examples/          the four example pairs: sample text, nothing else
  App.tsx            the three steps
  App.test.tsx       the whole app, driven the way a user would
docs/                how it works, its limits, the decisions behind it
```

The layout follows a few rules:

- **One folder, one subject.** A folder holds at most six files and has an `index.ts` that exports what the rest of the app may use. Other folders import from that index, never from a file inside. The exceptions are the app shell in `src/` itself, the generated `ui/` components, and folders that hold only text or CSS.
- **One file, one concern**, under 100 lines: usually one function or component, with the constants and interfaces that belong to it. A few functions that are one idea share a file (`heading.ts`, `similarity.ts`) instead of each getting a file, a test file and a folder. Test files, which are mostly cases, may run longer.
- **Tests sit next to the code**: `parse-sections.test.ts` is beside `parse-sections.ts`. There is no shared test folder; a test file builds the few sections it needs itself.
- **What only a component needs lives in that component's folder**, including its small functions, their tests, and components nothing else uses. `helpers/` is for functions the whole app shares.
- **Names instead of comments.** The code has no comments; the reasons are in [docs/](docs/).
- **Interfaces for data**, type aliases only for unions.

## Tests

`pnpm test` runs 209 tests in 20 files in a few seconds. Each test file is next to the file it tests.

The comparison is tested as plain functions. The screens are tested by [App.test.tsx](src/App.test.tsx), which drives the whole app the way a user would: pick an example, compare, open a folded run, mark a section as viewed, load a file. [docs/testing.md](docs/testing.md) says what each folder's tests pin down and what is not covered.

## Documentation

| Document                                | What is in it                                                            |
| --------------------------------------- | ------------------------------------------------------------------------ |
| [How it works](docs/how-it-works.md)    | The rules, the data model, the steps of the algorithm, cost and scaling. |
| [Limits and edge cases](docs/limits.md) | What it can and cannot do, and how each edge case is handled.            |
| [Decisions](docs/decisions.md)          | Why it is built this way, what each dependency is for, what comes next.  |
| [Testing](docs/testing.md)              | What the tests cover and what they do not.                               |
| [Spec](docs/spec.md)                    | The brief the tool was built from.                                       |

## Deployment

Every pull request and every push to `main` runs [the CI workflow](.github/workflows/ci.yml): Biome, the type check, the tests and the build. A push to `main` that passes is published to [GitHub Pages](https://johnadib.github.io/between-drafts/). The build is static files with relative paths, so it also works from any folder of any other static host.

## License

[MIT](LICENSE)
