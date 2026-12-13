import * as react from 'react';
import { HTMLAttributes, ReactNode } from 'react';
import { CandidateCoverSeed, CandidateCoverImageSize } from './candidate-cover-header.cjs';

interface CandidateReviewFact {
    label: ReactNode;
    value: ReactNode;
}
interface CandidateReviewCardProps extends Omit<HTMLAttributes<HTMLElement>, "onClick" | "title"> {
    name: ReactNode;
    avatar?: ReactNode;
    /**
     * The person's own cover, as media the host owns. Left out, the kit's
     * stock banner (`CoverBanner`) is drawn in its place, in the theme's
     * colours, so everyone's card is the same height; `null` draws no cover.
     */
    cover?: ReactNode | null;
    /**
     * Deals the stock banner its design, the same one every time: the
     * person's id, say. Left out, the name is the seed where it is plain text.
     */
    coverSeed?: CandidateCoverSeed;
    /**
     * The cover's size, the person's own or the stock one. `compact` caps it
     * at 96px, for a card wide enough that a full 4:1 banner would dwarf it;
     * narrower than 384px it is 4:1 either way.
     */
    coverSize?: CandidateCoverImageSize;
    headline?: ReactNode;
    headerActions?: ReactNode;
    beforeFacts?: ReactNode;
    facts?: readonly CandidateReviewFact[];
    /**
     * How the facts are set out. `spread` (the default): each value at the far
     * end of its row, for short values such as a grade or a place. `columns`:
     * every value starting on the same edge beside its label, for values that
     * are words or run to a second line.
     */
    factsLayout?: "spread" | "columns";
    insight?: CandidateReviewFact;
    /**
     * Rendered verbatim so a caller-owned action section is never double padded.
     * Left out on a card with an `insight`, the insight ends the card: its
     * surface runs to the card's edge, with no rule or strip under it.
     */
    actions?: ReactNode;
    selected?: boolean;
    subdued?: boolean;
    onSelect?: () => void;
    selectLabel?: string;
    /**
     * The name heading's level, 3 by default, to fit the page's outline. It
     * keeps the same size at every level.
     */
    titleLevel?: 2 | 3 | 4 | 5;
}
/** A slot-driven human-review card with no knowledge of records or decisions. */
declare function CandidateReviewCard(props: CandidateReviewCardProps): react.JSX.Element;
/** Shared record layout for a person under review or a prospective client. */
declare function RecordReviewCard({ name, avatar, cover, coverSeed, coverSize, headline, headerActions, beforeFacts, facts, factsLayout, insight, actions, selected, subdued, onSelect, selectLabel, titleLevel, "aria-expanded": ariaExpanded, className, ...props }: CandidateReviewCardProps): react.JSX.Element;

export { CandidateReviewCard, type CandidateReviewCardProps, type CandidateReviewFact, RecordReviewCard };
