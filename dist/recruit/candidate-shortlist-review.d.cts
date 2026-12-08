import * as react from 'react';
import { HTMLAttributes, ReactNode, Key } from 'react';
import { CandidateCoverSeed } from './candidate-cover-header.cjs';
import { CandidateShortlistProgress } from './candidate-shortlist-card.cjs';
import '../candidate-empty-copy-CZmg2ZoX.cjs';

/** How far a finger must travel sideways, in CSS pixels, for a swipe to count. */
declare const SHORTLIST_SWIPE_DISTANCE = 60;
interface CandidateShortlistReviewActionsProps {
    /** The controls, in order, such as a CandidateDecisionBar. */
    children?: ReactNode;
}
/**
 * Puts its children in the header of the CandidateShortlistReview it is drawn
 * inside, from anywhere under it: the chosen person's Yes and No, kept at the
 * top while their card scrolls. The host draws it where the controls' state
 * lives (beside the person's card, not inside a clickable one: a click on a
 * control still travels up through where it was drawn). Outside a review the
 * children are drawn in place.
 */
declare function CandidateShortlistReviewActions({ children }: CandidateShortlistReviewActionsProps): react.JSX.Element | null;
/** The words on a CandidateShortlistReview's header. */
interface CandidateShortlistReviewLabels {
    /** The way back to where the review opened from. */
    back: string;
    /** The previous person's button, by its accessible name. */
    previous: string;
    /** The next person's button, by its accessible name. */
    next: string;
    /** Where the review stands: "2 of 6 decided". */
    progress: (progress: CandidateShortlistProgress) => string;
    /** The progress bar's accessible name. */
    progressBar: string;
}
declare const candidateShortlistReviewLabels: CandidateShortlistReviewLabels;
interface CandidateShortlistReviewProps extends Omit<HTMLAttributes<HTMLElement>, "title" | "children"> {
    /** The shortlist's name, the review's heading. */
    title: ReactNode;
    /** A muted line under the title, such as the search the shortlist is for. Hidden on a phone. */
    subtitle?: ReactNode;
    /** The heading's level: 2 (the default), or 1 where the review is the page's main content. */
    titleLevel?: 1 | 2 | 3;
    /** Where the review stands, from `candidateShortlistProgress`. */
    progress: CandidateShortlistProgress;
    /** Leaves the review, such as back to the conversation it opened from. */
    onBack: () => void;
    /** Shows the previous person. Left out, the button is disabled. */
    onPrevious?: () => void;
    /** Shows the next person. Left out, the button is disabled. */
    onNext?: () => void;
    /**
     * The people, beside the detail, such as a CandidateShortlistQueue. Hidden
     * under 768px, where the detail takes the whole width and the header's
     * previous and next buttons move between people.
     */
    list?: ReactNode;
    /** Over the detail, such as a decision that didn't save. */
    alert?: ReactNode;
    /** The detail: the chosen person's card, or a CandidateShortlistReviewSummary. */
    children?: ReactNode;
    /** Under the detail, such as a control that moves on without deciding. */
    footer?: ReactNode;
    /**
     * The header's actions, such as the chosen person's Yes and No: between
     * previous and next where the header has room for them, on a row of their
     * own under it where it hasn't (a phone, a narrow pane). A control whose state lives
     * under the detail is drawn there through CandidateShortlistReviewActions
     * instead; both land in the same place.
     */
    actions?: ReactNode;
    /**
     * Names what the detail shows, such as the chosen person's id. When it
     * changes, the detail scrolls back to its top, and focus that was in the
     * detail (or was lost with it) moves to the detail, so a keyboard carries
     * on from the new person. Focus in the list or the header stays there.
     */
    detailKey?: Key;
    /** The detail region's accessible name, such as the chosen person's name. */
    detailLabel?: string;
    /**
     * Moves focus to the detail as the review first shows, for a host that
     * opens it in place of what had focus (the button that opened it, now
     * hidden), so a keyboard and a screen reader start in the review.
     */
    autoFocus?: boolean;
    /**
     * On a phone (under 768px), a sideways swipe across the detail moves
     * between people: left to `onNext`, right to `onPrevious`. It only ever
     * navigates. A touch that starts on a control, a pinch, a vertical
     * scroll, selected text or an open dialog is never a swipe. On by default;
     * the header's buttons stay the way to move without one.
     */
    swipe?: boolean;
    /** Overrides any of the header's words. */
    labels?: Partial<CandidateShortlistReviewLabels>;
}
/**
 * Reviewing a shortlist one person at a time, as a view of its own: a header
 * with a way back, the shortlist's name, and previous and next buttons either
 * side of the host's actions (each on the page's surface with a border in
 * the rule colour, the kit's `outline-subtle`); under it the list of people, with how many are
 * decided (in words over a thin bar) at its foot,
 * beside the detail the host draws, usually the chosen person's card. It
 * fills its container's height, the header staying put while the list and
 * the detail each scroll, so it needs a container with a height of its own.
 * Under 768px (the kit's `useIsMobile`) the list isn't drawn, the detail
 * takes the whole width, the way back is its arrow alone and the line under
 * the title says how many are decided.
 *
 * It holds no state: the host chooses who is shown, moves on after a
 * decision and owns what back means. The root is marked
 * `data-slot="candidate-shortlist-review"`.
 */
declare function CandidateShortlistReview({ title, subtitle, titleLevel, progress, onBack, onPrevious, onNext, list, alert, children, footer, actions, detailKey, detailLabel, autoFocus, swipe, labels: labelOverrides, ...props }: CandidateShortlistReviewProps): react.JSX.Element;
/** One person in a CandidateShortlistQueue. */
interface CandidateShortlistQueueItem {
    /** A stable key, such as the person's id; `onSelect` is given it. */
    id: string;
    name: ReactNode;
    /** Their role and company, on one line under the name. */
    headline?: ReactNode;
    /** Their face, as media the host owns, such as the kit's PersonAvatar. */
    avatar?: ReactNode;
    /**
     * Their own cover, as media the host owns, over the row. Left out, the
     * kit's stock banner is drawn in its place, so every row is the same
     * height; `null` draws no cover.
     */
    cover?: ReactNode | null;
    /**
     * Deals the stock banner its design, the same one their card gets: the
     * person's id, say. Left out, the name is the seed where it is plain text.
     */
    coverSeed?: CandidateShortlistQueueSeed;
    /** Their grade, such as a compact CandidateGradeBadge. */
    grade?: ReactNode;
    /** Their recorded answer, shown at the row's end. Left out (or null), they are still to decide. */
    decision?: "yes" | "no" | null;
}
/** What deals a queue row's stock banner its design; see `CandidateCoverSeed`. */
type CandidateShortlistQueueSeed = CandidateCoverSeed;
/** The words on a CandidateShortlistQueue. */
interface CandidateShortlistQueueLabels {
    /** The list's accessible name. */
    list: string;
    yes: string;
    no: string;
}
declare const candidateShortlistQueueLabels: CandidateShortlistQueueLabels;
interface CandidateShortlistQueueProps extends Omit<HTMLAttributes<HTMLElement>, "onSelect" | "children"> {
    items: readonly CandidateShortlistQueueItem[];
    /** The person shown beside the list: their row is marked `aria-current`. */
    selectedId?: string | null;
    onSelect: (id: string) => void;
    labels?: Partial<CandidateShortlistQueueLabels>;
}
/**
 * The people of a shortlist as rows to pick from, for a review's list: each
 * row the kit's InteractiveCard (a button) with the person's cover, their face
 * half over it, then their name and headline, their grade, and Yes or No once
 * they have one (a row with no cover keeps the face beside the name). The
 * cover is the one their card wears, in the same frame at its own 4:1 (so a
 * banner with words on it shows whole): their own, or the
 * kit's stock banner dealt by the same seed. The chosen row
 * takes the card's selected border and is marked `aria-current`. The rows are
 * a list in a `nav` named by `labels.list` and marked
 * `data-slot="candidate-shortlist-queue"`.
 */
declare function CandidateShortlistQueue({ items, selectedId, onSelect, labels: labelOverrides, ...props }: CandidateShortlistQueueProps): react.JSX.Element;
/** Someone in a CandidateShortlistReviewSummary, with why they got their answer. */
interface CandidateShortlistReviewSummaryPerson {
    id: string;
    name: ReactNode;
    /** Why: the reason given with the answer. Left out, `labels.noReason`. */
    reason?: ReactNode;
}
/** The words on a CandidateShortlistReviewSummary. */
interface CandidateShortlistReviewSummaryLabels {
    /** The heading: "All 6 decided". */
    title: (total: number) => string;
    /** The line under it: "You said yes to 4 and no to 2." */
    description: (yes: number, no: number) => string;
    /** The Yes column's heading: "Yes (4)". */
    yes: (count: number) => string;
    /** The No column's heading: "No (2)". */
    no: (count: number) => string;
    /** Where someone has no reason. */
    noReason: string;
    /** The main button. */
    back: string;
    /** The second button, which goes through the people again. */
    reviewAgain: string;
}
declare const candidateShortlistReviewSummaryLabels: CandidateShortlistReviewSummaryLabels;
interface CandidateShortlistReviewSummaryProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
    yes: readonly CandidateShortlistReviewSummaryPerson[];
    no: readonly CandidateShortlistReviewSummaryPerson[];
    /** Leaves the review. */
    onBack: () => void;
    /** Goes through the people again. Left out, there is no second button. */
    onReviewAgain?: () => void;
    /** The heading's level: 2 (the default), or 3 under a heading of the host's own. The columns' are one level under it. */
    titleLevel?: 2 | 3;
    labels?: Partial<CandidateShortlistReviewSummaryLabels>;
}
/**
 * The end of a review: everyone decided, the Yes and the No side by side
 * (stacked on a phone), each person with their reason, and the way back.
 * The root is marked `data-slot="candidate-shortlist-review-summary"`.
 */
declare function CandidateShortlistReviewSummary({ yes, no, onBack, onReviewAgain, titleLevel, labels: labelOverrides, ...props }: CandidateShortlistReviewSummaryProps): react.JSX.Element;

export { CandidateShortlistQueue, type CandidateShortlistQueueItem, type CandidateShortlistQueueLabels, type CandidateShortlistQueueProps, type CandidateShortlistQueueSeed, CandidateShortlistReview, CandidateShortlistReviewActions, type CandidateShortlistReviewActionsProps, type CandidateShortlistReviewLabels, type CandidateShortlistReviewProps, CandidateShortlistReviewSummary, type CandidateShortlistReviewSummaryLabels, type CandidateShortlistReviewSummaryPerson, type CandidateShortlistReviewSummaryProps, SHORTLIST_SWIPE_DISTANCE, candidateShortlistQueueLabels, candidateShortlistReviewLabels, candidateShortlistReviewSummaryLabels };
