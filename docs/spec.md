# Spec: comparing two text files section by section

## Overview

The task is to design and implement a tool for comparing two text files, focusing on differences at the section level. The files use a simplified markdown format with headers and plain text content, making it straightforward to group content by section. The tool should identify differences such as modified, added, and removed sections and display them in the UI section by section with specific differences in each section highlighted (see the example below).

## Problem description

This project involves creating a tool for comparing two text files (`file1.txt` and `file2.txt`) to identify changes at a high level. The files use a markdown-like structure where headers (lines starting with `#`) define sections, and the content under each header belongs to that section. The tool should:

1. Parse the files into sections.
2. Compare the sections of the two files.
3. Display the differences visually, using cards to highlight modified, added, or removed sections.
4. Replace identical sections with placeholders indicating the count of such sections.

## Input format

The input consists of two text files in a simplified markdown format:

- **Headers**: lines starting with `#` are treated as headers and define the start of a new section.
- **Content**: all lines following a header belong to that header's section, up to the next header or the end of the file.

For example:

### file1.txt

```text
# Header That Has Updated Content

Suggested edits to the tracked doc go here, showcasing what changes we are applying with inline editing TBD

# Header That Remains Unchanged

Content of an unchanged section.

# Also Unchanged Header

Unchanged content of unchanged header.

# Deleted Header

Sometimes it can be deletion.
```

### file2.txt

```text
# Header That Has Updated Content

Suggested changes to the redlined document go here, showcasing what changes we are applying with web UI

# New Header

Sometimes it is multiple paragraph insertion.

This paragraph has been inserted, nothing was removed.

# Header That Remains Unchanged

Content of an unchanged section.

# Also Unchanged Header

Unchanged content of unchanged header.
```

### Result

A list titled **Diffs**, one card per changed section, in document order:

> **Header That Has Updated Content**
>
> Suggested ~~edits~~ <ins>changes</ins> to the ~~tracked doc~~ <ins>redlined document</ins> go here, showcasing what changes we are applying with ~~inline editing TBD~~ <ins>web UI</ins>

> **[+] New Header** (card and text in green)
>
> Sometimes it is multiple paragraph insertion.
>
> This paragraph has been inserted, nothing was removed.

_2 more sections..._

> **[-] Deleted Header** (card and text in red)
>
> Sometimes it can be deletion.

Deleted words are red and struck through; inserted words are green.

## Requirements and notes

1. Any language and any libraries. TypeScript, React, Tailwind and NextUI are a good default.
2. Visual fidelity is not required. The result should look roughly like the one above; it does not need to be pixel-perfect.
3. File upload is not required. Two hardcoded strings with the file contents are enough.
4. Tests are not required, but the testing strategy should be thought through.
5. Pay attention to data model design.
6. Keep it small: a few hours of work.
