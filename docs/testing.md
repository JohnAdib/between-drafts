# Testing

Every test sits next to the file it tests: `parse-sections.ts` and `parse-sections.test.ts` are in the same folder. Run them all with `pnpm test`: 209 tests in 20 files, in a few seconds.

There is no shared test folder. A test file builds the few sections or documents it needs with a two-line helper of its own, so each file reads top to bottom without opening another.

## What the tests pin down

The comparison has no React in it, so it is tested as plain functions.

| Where                                             | What its tests pin down                                                                                                                                                                                                 |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`src/diff/parse/`](../src/diff/parse/)           | Every parsing rule in the [edge-case table](limits.md#edge-cases).                                                                                                                                                      |
| [`src/diff/words/`](../src/diff/words/)           | Counting words; phrase grouping in the word diff; that segments rebuild both bodies for spacing, tabs and Unicode.                                                                                                      |
| [`src/diff/similarity/`](../src/diff/similarity/) | The similarity measure, and both thresholds at and just under each.                                                                                                                                                     |
| [`src/diff/pair/`](../src/diff/pair/)             | Unchanged, modified, added and removed; when two headings are the same; insertion order; repeated headings; renames; ties; the size guard at and above its limit.                                                       |
| [`src/diff/moves/`](../src/diff/moves/)           | Moves up and down, moved and edited, what must _not_ be linked, one-to-one links; how each move is described.                                                                                                           |
| [`src/diff/summary/`](../src/diff/summary/)       | Folding unchanged runs and counting changes.                                                                                                                                                                            |
| [`src/diff/`](../src/diff/)                       | The whole pipeline: the spec's own example gives exactly the four rows the spec shows; every status fills the fields the [data model](how-it-works.md#data-model) says; a result survives a JSON round trip.            |
| [`src/drafts/`](../src/drafts/)                   | Typing, loading a file, loading an example, swap and clear; telling an untouched example from the user's own text.                                                                                                      |
| [`src/components/`](../src/components/)           | The functions next to the components: which whitespace is worth drawing and how it is named, the neighbour of a changed segment, a section's name on screen, the words that describe a move, the word count of a draft. |
| [`src/helpers/`](../src/helpers/)                 | Plurals.                                                                                                                                                                                                                |
| [`src/App.test.tsx`](../src/App.test.tsx)         | The screens, below.                                                                                                                                                                                                     |

Two checks do more work than the rest:

- **Nothing lost.** A result must give back both drafts' sections in order, and every paired body must rebuild from its segments. The pairing and move tests check the first half on every case they run; the pipeline tests check both.
- **Best possible pairing.** "Nothing lost" would also pass if the tool removed everything and added everything. So one test builds every document of up to three sections from two headings and two similar bodies (85 documents, 7,225 pairs), finds the best score by trying every pairing, and checks that the table found the same score. For those pairs it shows the table maximises the score. It does not show the score is the right one; the tests with named cases argue that.

## The screens

[App.test.tsx](../src/App.test.tsx) renders the whole app in a simulated browser (jsdom, with React Testing Library) and uses it the way a user would. Its 18 tests cover:

- the first page, loading an example, and keeping or clearing it when you switch to your own drafts;
- swap, clear, and Compare staying disabled while both drafts are blank;
- the short example's result: its cards, its counts, the struck and inserted words;
- opening a folded run and folding it back; marking a section as viewed;
- every moved section in the policy example having a working link at both places;
- a change that is only spacing, the message for identical drafts, the message for too many sections;
- going back to edit, Ctrl + Enter, loading a `.txt` file and refusing another kind.

## Not covered

A simulated browser has no layout, so nothing here checks how the page looks. That was checked in a scripted Chrome at desktop and phone widths: the three steps, each example, the tooltips on whitespace marks, the scroll to the other place of a move, what a select-all picks up, and printing the contract as a PDF.

Three things need a real browser and have no test: the print button, the scroll and flash when a move link is followed, and dragging a file or text onto a draft. Loading a file is tested through the file picker.

Still to add: one browser test per example that compares a screenshot.
