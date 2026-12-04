import * as react from 'react';
import { HTMLAttributes, ReactNode } from 'react';

interface CandidateReviewActionRowProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
    /** The row's controls, in order. */
    children: ReactNode;
    /**
     * Stops every click inside the row, including one on the gap between two
     * controls, from reaching a surrounding clickable card. Controls that stop
     * their own clicks don't need it.
     */
    isolateClicks?: boolean;
    /**
     * `inline` (default): the controls on one line under a keyline, wrapping
     * when the line runs out of room. `split`: a pair of controls with no
     * keyline, for a two-way call such as remove or include. They share a
     * narrow row in equal halves and sit right-aligned at their natural width
     * from the `sm` breakpoint up; give each `width="responsive"`.
     */
    layout?: "inline" | "split";
    /** Space between inline controls. `xs` packs a row of quiet buttons. */
    gap?: "xs" | "sm";
    /**
     * One more control at the end of an inline row, pushed to its far side,
     * such as a quiet "Decide later" beside Yes and No. It wraps with the rest
     * when the row runs out of room. Not drawn in the `split` layout.
     */
    trailing?: ReactNode;
}
/**
 * The action row at the foot of a review card: a keyline, then the controls
 * on one line that wraps when it runs out of room, or a pair of controls
 * with `layout="split"`.
 *
 * Pass it as `CandidateReviewCard`'s `actions`, which renders it verbatim, so
 * the row is never padded twice. Under a card's facts or insight, which end
 * on a rule of their own, the card hides the keyline, so there is one rule
 * between the content and the controls. The root is marked
 * `data-slot="candidate-review-action-row"`, and the inline controls
 * `data-slot="candidate-review-action-row-controls"`.
 */
declare function CandidateReviewActionRow({ children, isolateClicks, layout, gap, trailing, ...props }: CandidateReviewActionRowProps): react.JSX.Element;

export { CandidateReviewActionRow, type CandidateReviewActionRowProps };
