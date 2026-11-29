export type ChangeKind =
  | "modified"
  | "added"
  | "removed"
  | "moved"
  | "unchanged"

interface ChangeStyle {
  label: string
  titleMark: string | null
  card: string
  bodyDivider: string
  ink: string
  badge: string
}

export const CHANGE_STYLES: Record<ChangeKind, ChangeStyle> = {
  modified: {
    label: "Modified",
    titleMark: null,
    card: "",
    bodyDivider: "",
    ink: "",
    badge: "bg-edited-wash text-edited-ink",
  },
  added: {
    label: "Added",
    titleMark: "[+]",
    card: "bg-added-tint ring-added-line",
    bodyDivider: "border-added-line",
    ink: "text-added-ink",
    badge: "bg-added-wash text-added-ink",
  },
  removed: {
    label: "Removed",
    titleMark: "[-]",
    card: "bg-removed-tint ring-removed-line",
    bodyDivider: "border-removed-line",
    ink: "text-removed-ink",
    badge: "bg-removed-wash text-removed-ink",
  },
  moved: {
    label: "Moved",
    titleMark: null,
    card: "bg-moved-tint ring-moved-line",
    bodyDivider: "border-moved-line",
    ink: "",
    badge: "bg-moved-wash text-moved-ink",
  },
  unchanged: {
    label: "Unchanged",
    titleMark: null,
    card: "",
    bodyDivider: "",
    ink: "text-muted-foreground",
    badge: "bg-muted text-muted-foreground",
  },
}
