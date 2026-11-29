# How it works

What counts as the same section, how the result is modelled, the steps of the comparison, and what it costs. The code is in [`src/diff/`](../src/diff/).

## The rules

**A section** is a line starting with one or more `#`, and every line after it up to the next such line. Text before the first heading is a section of its own with no title.

**Two bodies are similar** when both are at least 4 words long and share at least 60% of their words.

**Pairing in order.** Two sections may be paired if their headings match (same number of `#`, same title). They may also be paired as a rename, with different headings, if all of this holds: their bodies are similar; the old heading went missing (fewer sections carry it in the second document) and the new heading appeared (more sections carry it); and neither body appears more than once in its own document. Of all ways to pair without crossing, the highest total score wins; among equal totals, the one that leaves more sections at the place they had.

**Linking what is left over.** A removed section and an added one are linked as a move if their headings match and their bodies are identical or similar.

| What was found                             | Result                                                                                                                                           |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Paired, same heading, identical body       | Unchanged                                                                                                                                        |
| Paired, same heading, different body       | Modified                                                                                                                                         |
| Paired, different headings, similar bodies | Renamed (a modified card with the old title struck through)                                                                                      |
| Left over on both sides, linked            | Moved (both places shown and linked: "Moved from here" at the old one, "Moved here" at the new one, "Moved here and edited" if the text changed) |
| Left over, not linked                      | Removed, or added                                                                                                                                |

A way to remember it: heading, position and body are three signals, and two of them have to agree. Position means being part of the best in-order pairing, so inserting a section above shifts everything down without moving anything.

**What counts as the same text.** A body is compared character for character, with three things set aside:

- One blank line at each edge of a body (see [Decisions](decisions.md)), and the line break that ends a file.
- Line endings and a byte order mark: a file saved on Windows or an old Mac is read like plain Unix text.
- The syntax of a heading line: up to three spaces of indentation, the `#` marks, closing marks (`## Title ##`) and the spaces around the title. The title's own text, inner spacing included, is compared as typed.

## Data model

The model is three interfaces in [`src/diff/model.ts`](../src/diff/model.ts). Everything the comparison produces is made of them.

```ts
interface Section {
  level: number
  title: string
  body: string
}

interface Segment {
  op: "equal" | "insert" | "delete"
  text: string
}

interface SectionDiff {
  status:
    | "unchanged"
    | "modified"
    | "added"
    | "removed"
    | "movedFrom"
    | "movedTo"
  before: Section | null
  after: Section | null
  segments: Segment[]
  moveId: number | null
}
```

A `Section` is one heading and everything under it; level 0 is text before the first heading. A `Segment` is a run of body text that both drafts have (`equal`), only the second has (`insert`), or only the first has (`delete`).

The comparison is a `SectionDiff[]`: one record per section, in reading order. Every record has the same five fields, and `status` says how to read them.

| `status`    | `before`                     | `after`                      | `segments`                                | `moveId`          |
| ----------- | ---------------------------- | ---------------------------- | ----------------------------------------- | ----------------- |
| `unchanged` | the section                  | the same section             | empty                                     | `null`            |
| `modified`  | its first version            | its second version           | the word changes                          | `null`            |
| `added`     | `null`                       | the section                  | empty                                     | `null`            |
| `removed`   | the section                  | `null`                       | empty                                     | `null`            |
| `movedFrom` | the section at its old place | `null`                       | empty                                     | the move's number |
| `movedTo`   | the section as it was        | the section at its new place | the word changes; all `equal` if unedited | the same number   |

- **One shape, so it can be stored as it is.** Types are gone when the code runs; what would reach a database is the object. Every record has the same keys, with `null` where a side does not exist, so the list fits one table or one collection: one row per record, its place in the list as the order, `before` and `after` as nullable columns or embedded documents, `segments` as JSON. A test checks that every record has exactly these five keys and that a result is the same after a round trip through JSON.
- **`before` and `after` mean the same thing in every record**: the section in the first draft and the section in the second. The first draft's sections in order are the `before` of every record except `movedTo` (its old place is its `movedFrom` record); the second draft's are every `after`.
- **What the flat record gives up.** One interface per status would let the compiler prove that an added section has no `before`. It would also be six shapes for one thing, with field names that differ from status to status, and none of that reaches storage. So the table above is kept true by the three places that create records, a test pins it row by row, and the card component checks that a record has what its status needs before it draws.
- A rename needs no status of its own: a modified record carries both sections, so the screen reads the rename off the two headings.
- A move is two records, one at each place, sharing a `moveId`. That keeps the list readable top to bottom as either document.
- Two properties hold for every result and are checked in the tests: the records read back as the first draft's sections in order and as the second draft's, and the segments of a pair rebuild both of its bodies exactly.

Three more shapes are worked out from a result for the screen. They are not part of what would be stored, and each lives next to the function that produces it:

| Shape          | What it is                                                                                          | Where                                                              |
| -------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `DiffRow`      | Changed records as they are; each run of unchanged ones folded into one row that keeps its sections | [collapse-unchanged.ts](../src/diff/summary/collapse-unchanged.ts) |
| `MoveInfo`     | Which way a section went, whether it was edited, and the section it followed in each draft          | [describe-moves.ts](../src/diff/moves/describe-moves.ts)           |
| `ChangeCounts` | How many sections changed in each way                                                               | [count-changes.ts](../src/diff/summary/count-changes.ts)           |

## The steps

`diffDocuments(a, b)` in [diff-documents.ts](../src/diff/diff-documents.ts) runs three steps; the screen adds the fourth.

1. **Parse** ([parse-sections.ts](../src/diff/parse/parse-sections.ts)). One pass over the lines.
2. **Pair in order** ([diff-sections.ts](../src/diff/pair/diff-sections.ts)). A table with one row per section of the first file and one column per section of the second. Each cell holds the best total score for the sections from there to the end, filled from the bottom-right corner. A cell considers three moves: pair these two sections (if they may be paired), skip the first file's section (removed), or skip the second file's (added). The winning move is stored per cell, and reading the stored moves from the top-left corner gives the result. Ties go to pair, then remove, then add, so the same input always gives the same output.

   A pair scores 999 for a matching heading, plus for its body: 1000 if identical, the similarity (600 to 999) if similar, and nothing otherwise, so words shared below the 60% bar cannot decide between two partners. A matching heading is worth just under an identical body: when the two point at different partners the text wins, but two matching headings still outweigh one matching body.

   Each pair's word-level changes ([diff-inline.ts](../src/diff/words/diff-inline.ts)) are computed as the pair is made, with the `diff` library. Unchanged pairs skip that.
3. **Link moves** ([detect-moves.ts](../src/diff/moves/detect-moves.ts)). Of the sections left over, group the added ones by heading, and link each removed one to an added one with the same heading whose body is identical or similar. Strongest links first, each section used once. A linked pair gets its word-level changes here.
4. **Fold** ([collapse-unchanged.ts](../src/diff/summary/collapse-unchanged.ts)) each run of unchanged sections into one row.

**Similarity** ([similarity.ts](../src/diff/similarity/similarity.ts)) is the Dice coefficient on word counts: twice the words two bodies share, over the words they have together. It ignores case, punctuation and word order. It only decides _which_ sections belong together; what changed inside them is always shown by the word diff.

### One example through all the steps

A small case with repeated headings (it is one of the tests). Every heading is `# Clause`.

|     | First file                                                | Second file                                               |
| --- | --------------------------------------------------------- | --------------------------------------------------------- |
| 1   | The supplier delivers the goods to the buyer's warehouse. | The parties agree the terms that follow.                  |
| 2   | The buyer inspects the goods within five working days.    | The supplier delivers the goods to the buyer's warehouse. |
| 3   | Rejected goods are returned at the supplier's cost.       | The buyer inspects the goods within ten working days.     |

Every pair has a matching heading, so every pair scores at least 999. Two pairs score more: first-file 1 with second-file 2 (identical, 1999) and first-file 2 with second-file 3 (8 of 9 words shared, 999 + 889).

- Pairing straight down, 1-1, 2-2, 3-3, totals 2997.
- Pairing 1-2 and 2-3 totals 3887 and wins.

So second-file 1 is **added**, the supplier clause is **unchanged**, the inspection clause is **modified** (`five` struck, `ten` inserted), and first-file 3 is **removed**. The two leftovers share the heading "Clause", but their bodies have almost nothing in common, so they are not linked as a move. Folding turns the single unchanged section into "1 more section...".

## Complexity and scaling

With `n` and `m` sections and bodies of `w` words:

| Step          | Cost                                                                                                                                                                                                                                     |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Parse         | Linear in the text.                                                                                                                                                                                                                      |
| Pair in order | `n × m` cells. Memory is `8(n+1)(m+1) + n(m+1)` bytes: a 64-bit score and a one-byte choice per cell, so about 36 MB at the most the limit allows, 4 million cells (2,000 sections a side). Each cell also compares two word-count maps. |
| Link moves    | Comparing leftovers that share a heading, then sorting the candidate links.                                                                                                                                                              |
| Word diff     | Per changed pair, roughly `w × d` where `d` is the number of changed words (Myers' algorithm). A full rewrite of a long body is the worst case.                                                                                          |

`pnpm bench` on one machine (AMD Ryzen 7 9800X3D, Node 26), run inside the test runner, which adds overhead. Sections in the first three rows are 40 words long, so these say how the cost grows, not how long a real document takes:

| Input                                            | Time per comparison |
| ------------------------------------------------ | ------------------- |
| 100 sections a side, 1 in 20 edited              | 5 ms                |
| 300 sections a side                              | 27 ms               |
| 1,000 sections a side                            | 208 ms              |
| One section of 2,000 words, 1 word in 10 changed | 9 ms                |
| One section of 10,000 words                      | 218 ms              |

**What this means.** Which stage becomes the problem depends on the shape of the input, not just its size: many sections stress the table (ten times the sections is a hundred times the cells), one long rewritten section stresses the word diff. The comparison runs once, when you press Compare, on the main thread; a slow one freezes the page for as long as it takes.

**Next steps, in this order, and only when a measurement asks for it:**

1. Move the comparison to a Web Worker with a progress state, so a slow comparison never freezes the page, and give the word diff a time limit that falls back to "old text struck, new text inserted".
2. Skip identical sections at the start and end of both files before building the table. Most edits are local, so this removes most of the table. It needs care: among several identical same-titled sections it can change which one is paired.
3. Score renames only inside the gaps left by a heading-only pass, so most cells never compare bodies. Also with care: an early heading match can take a section that a rename needed.
4. Only then the heavier options: a linear-space table, or a virtualised list for thousands of cards.

None of this needs a server. It is a static page; ten times the users is ten times the downloads of the same files.
