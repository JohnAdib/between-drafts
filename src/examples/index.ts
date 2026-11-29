import contract1 from "@/examples/contract/original.txt?raw"
import contract2 from "@/examples/contract/revised.txt?raw"
import policy1 from "@/examples/policy/original.txt?raw"
import policy2 from "@/examples/policy/revised.txt?raw"
import reference1 from "@/examples/reference/original.txt?raw"
import reference2 from "@/examples/reference/revised.txt?raw"
import spacing1 from "@/examples/spacing/original.txt?raw"
import spacing2 from "@/examples/spacing/revised.txt?raw"

export interface Example {
  name: string
  description: string
  original: string
  revised: string
}

export const examples: Example[] = [
  {
    name: "Services agreement",
    description:
      "A long contract in two drafts: clauses edited, added, removed, renamed and moved, plus a tab, a doubled space and a blank line.",
    original: contract1,
    revised: contract2,
  },
  {
    name: "Remote work policy",
    description:
      "Sections put in a new order, some going up and some down, and two headings renamed.",
    original: policy1,
    revised: policy2,
  },
  {
    name: "Short example",
    description:
      "Four short sections: one edited, one added, one removed, two untouched.",
    original: reference1,
    revised: reference2,
  },
  {
    name: "Spacing only",
    description:
      "The same words in both drafts. Only spaces and line breaks differ.",
    original: spacing1,
    revised: spacing2,
  },
]
