import * as react from 'react';
import { HTMLAttributes, ReactNode, Ref } from 'react';
import { C as CandidateEmptyCopy } from '../candidate-empty-copy-CZmg2ZoX.cjs';

/** Where the review of a shortlist stands: how many people, and how many have a Yes or a No. */
interface CandidateShortlistProgress {
    total: number;
    yes: number;
    no: number;
    /** Yes and No together. */
    decided: number;
    /** Still to decide. */
    left: number;
}
/**
 * A shortlist's progress from its size and its Yes and No counts. Counts are
 * clamped, so a decision the host counts twice never shows more decided than
 * there are people.
 */
declare function candidateShortlistProgress(total: number, yes?: number, no?: number): CandidateShortlistProgress;
/** The words on a CandidateShortlistCard and the review that opens from it. */
interface CandidateShortlistCardLabels {
    /** The first names under the avatars, with how many more there are than it names. */
    names: (firstNames: readonly string[], more: number) => string;
    /** Where the review stands: "2 of 6 decided". The Yes and No counts sit beside it. */
    progress: (progress: CandidateShortlistProgress) => string;
    /** The Yes count's badge, which is also what a screen reader says: "3 yes". */
    yes: (count: number) => string;
    /** The No count's badge: "1 no". */
    no: (count: number) => string;
    /** The faces' group, by its accessible name, when they can be picked. */
    faces: string;
    /** A face's button, by its accessible name: "Review Alex Morgan". */
    selectPerson: (name: string) => string;
    /** The "+N" face's button, which opens the review as the main button does. */
    others: (count: number) => string;
    /** The progress bar's accessible name. */
    progressBar: string;
    /** The button while nobody is decided: "Review 6 people". */
    review: (total: number) => string;
    /** The button part way through: "Continue review (4 left)". */
    continue: (left: number) => string;
    /** The button once everyone is decided. */
    open: string;
}
declare const candidateShortlistCardLabels: CandidateShortlistCardLabels;
/** The label the card's button carries, from where the review stands. */
declare function candidateShortlistReviewLabel(progress: CandidateShortlistProgress, labels?: Pick<CandidateShortlistCardLabels, "review" | "continue" | "open">): string;
/** One person on the card: drawn in the avatar stack and named in the line under it. */
interface CandidateShortlistCardPerson {
    /** A stable key, such as the person's id. */
    id: string;
    /** The full name, for the avatar's initials. */
    name: string;
    /** The name the line under the avatars uses. Left out, the first word of `name`. */
    firstName?: string;
    /** Their photo, already resolved by the host; initials show without one. */
    photoUrl?: string | null;
}
interface CandidateShortlistCardProps extends Omit<HTMLAttributes<HTMLElement>, "title" | "children"> {
    /** The shortlist's name, the card's heading. It names the section. */
    title: ReactNode;
    /** A short label above the title, such as which delivery this is. */
    eyebrow?: ReactNode;
    /** A muted line under the title: why these people. */
    description?: ReactNode;
    /** Beside the heading, at its end, such as a status badge. It keeps its width. */
    status?: ReactNode;
    /** The shortlist's people, in its order. None shows the blank slate in place of the rest. */
    people: readonly CandidateShortlistCardPerson[];
    /** How many have a Yes and how many a No. Left out, nobody is decided yet. */
    decisions?: {
        yes: number;
        no: number;
    };
    /**
     * Opens the review. The button reads "Review 6 people", then "Continue
     * review (4 left)", then "Open shortlist" once everyone is decided. Left
     * out, there is no button.
     */
    onReview?: () => void;
    /**
     * Opens the review at one person. Given it, each face is a button, named
     * "Review Alex Morgan" with the full name as its tooltip, and the "+N"
     * face opens the review as `onReview` does. Left out, the faces are
     * decoration.
     */
    onSelectPerson?: (id: string) => void;
    /** Replaces the button's derived words. */
    reviewLabel?: ReactNode;
    /** The button, for a host that moves focus back to it, such as on returning from the review. */
    reviewRef?: Ref<HTMLButtonElement>;
    /** Under the card, such as where the shortlist is delivered. Not shown while it holds nobody. */
    footer?: ReactNode;
    /** The blank slate's wording. Defaults to "No candidates shortlisted yet". */
    empty?: CandidateEmptyCopy;
    /** How many faces the stack shows before "+N". Defaults to 6. */
    maxAvatars?: number;
    /** The heading's level: 2 (the default), 3 or 4, to fit the page's outline. */
    titleLevel?: 2 | 3 | 4;
    /** Overrides any of the card's words. */
    labels?: Partial<CandidateShortlistCardLabels>;
}
/**
 * A shortlist as one compact card, for a thread or a feed: the title over
 * why these people, a stack of their faces with
 * their first names, how far the review has got with the Yes and No counts
 * as badges, and one button that opens the review the host draws elsewhere
 * (`CandidateShortlistReview`). The people themselves aren't drawn here.
 *
 * The root is a `section` named by its title and marked
 * `data-slot="candidate-shortlist-card"`; the card inside it is the kit's
 * Card, which keeps its own `data-slot`. The footer sits under the card.
 */
declare function CandidateShortlistCard({ title, eyebrow, description, status, people, decisions, onReview, onSelectPerson, reviewLabel, reviewRef, footer, empty, maxAvatars, titleLevel, labels: labelOverrides, ...props }: CandidateShortlistCardProps): react.JSX.Element;

export { CandidateShortlistCard, type CandidateShortlistCardLabels, type CandidateShortlistCardPerson, type CandidateShortlistCardProps, type CandidateShortlistProgress, candidateShortlistCardLabels, candidateShortlistProgress, candidateShortlistReviewLabel };
