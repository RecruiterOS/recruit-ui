import { cn } from "@epicbagel/saas-kit/lib/utils";
import { Badge, type BadgeProps } from "@epicbagel/saas-kit/primitives/badge";
import type { HTMLAttributes } from "react";

/** Host-owned wording for a rank. */
export interface CandidateRankBadgeLabels {
  /** What the badge shows, from the formatted rank and total (the total is absent without one). */
  text: (rank: string, total?: string) => string;
  /** What a screen reader says in its place, from the same values. */
  name: (rank: string, total?: string) => string;
}

const LABELS: CandidateRankBadgeLabels = {
  text: (rank, total) => (total ? `#${rank} of ${total}` : `#${rank}`),
  name: (rank, total) => (total ? `Rank ${rank} of ${total}` : `Rank ${rank}`),
};

export interface CandidateRankBadgeProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  /** Where the person stands, from 1. */
  rank: number;
  /** How many people are ranked. */
  total?: number;
  /** The locale the numbers are grouped for, such as `en-GB`. Defaults to the reader's own. */
  locale?: string;
  /** The kit badge size. Defaults to `compact`, for a dense card. */
  size?: BadgeProps["size"];
  /** The kit badge variant. Defaults to `outline`. */
  variant?: BadgeProps["variant"];
  labels?: Partial<CandidateRankBadgeLabels>;
}

/**
 * Where a person stands in a ranked list, such as "#561 of 3,455", as a
 * small badge with tabular figures, its numbers grouped for the locale. A
 * screen reader hears it in words ("Rank 561 of 3,455"), since a bare "#"
 * reads as "number sign".
 *
 * The host ranks the people: the badge only shows where one stands. The root
 * is the kit Badge and keeps the kit's own `data-slot`, which theme
 * stylesheets select on; `data-rank` holds the rank.
 */
export function CandidateRankBadge({
  rank,
  total,
  locale,
  size = "compact",
  variant = "outline",
  labels,
  className,
  ...props
}: CandidateRankBadgeProps) {
  const text = { ...LABELS, ...labels };
  const format = new Intl.NumberFormat(locale);
  const shownRank = format.format(rank);
  const shownTotal = total === undefined ? undefined : format.format(total);

  return (
    <Badge
      as="span"
      variant={variant}
      size={size}
      weight="normal"
      shrink
      data-rank={rank}
      className={cn("tabular-nums", className)}
      {...props}
    >
      <span aria-hidden>{text.text(shownRank, shownTotal)}</span>
      <span className="sr-only">{text.name(shownRank, shownTotal)}</span>
    </Badge>
  );
}
