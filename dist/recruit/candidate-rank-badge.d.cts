import * as react from 'react';
import { HTMLAttributes } from 'react';
import { BadgeProps } from '@epicbagel/saas-kit/primitives/badge';

/** Host-owned wording for a rank. */
interface CandidateRankBadgeLabels {
    /** What the badge shows, from the formatted rank and total (the total is absent without one). */
    text: (rank: string, total?: string) => string;
    /** What a screen reader says in its place, from the same values. */
    name: (rank: string, total?: string) => string;
}
interface CandidateRankBadgeProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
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
declare function CandidateRankBadge({ rank, total, locale, size, variant, labels, className, ...props }: CandidateRankBadgeProps): react.JSX.Element;

export { CandidateRankBadge, type CandidateRankBadgeLabels, type CandidateRankBadgeProps };
