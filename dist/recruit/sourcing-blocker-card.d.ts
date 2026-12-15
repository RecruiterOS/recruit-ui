import * as react from 'react';
import { HTMLAttributes, ReactNode } from 'react';
import { HeadingLevel } from '@epicbagel/saas-kit/primitives/heading';

/** One answer to a blocked search: a button the reader can pick. */
interface SourcingBlockerOption {
    /** Tells the option from the others, and tells the host which was picked. */
    id: string;
    /** The button's words, already worded by the host: "Remove it, send me the 13". */
    label: ReactNode;
}
/** A blocker the reader has answered, as the card says it once it offers nothing more. */
interface SourcingBlockerResolution {
    /** What was done, in a few words: "Must-have removed". */
    label: ReactNode;
    /**
     * Takes the answer back. While a promise it returns is pending the control
     * is held. Without it the line says what was done and offers nothing.
     */
    onUndo?: () => unknown;
}
/** Host-owned wording for the card's fixed parts. */
interface SourcingBlockerLabels {
    /** The label over the requirement, in the reader's terms. */
    requirement: ReactNode;
    /** The accessible name of the options, as a group. */
    options: string;
    /** The control that takes an answer back. */
    undo: ReactNode;
}
declare const sourcingBlockerLabels: Readonly<SourcingBlockerLabels>;
/** The most alternatives the card offers beside the recommended one. */
declare const SOURCING_BLOCKER_MAX_ALTERNATIVES = 3;
interface SourcingBlockerCardProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
    /**
     * The question the blocker puts to the reader, with its number, already
     * worded by the host: "Remove this must-have? It's blocking 13 strong
     * people." It names nobody.
     */
    headline: ReactNode;
    /** The requirement in the way, in the brief's own words, under `labels.requirement`. */
    requirement: ReactNode;
    /** A line or two on why it can't be met, and what keeping it means. */
    reason?: ReactNode;
    /** The change whoever ran the search recommends: the card's primary button. */
    recommended: SourcingBlockerOption;
    /** Other answers, such as keeping the requirement: quieter buttons beside it. The first three show. */
    alternatives?: readonly SourcingBlockerOption[];
    /**
     * Takes the option the reader picked. While a promise it returns is
     * pending every option is held. Without it the card states the blocker
     * and offers nothing.
     */
    onPick?: (option: SourcingBlockerOption) => unknown;
    /** Holds every control, such as while a reply is already on its way. */
    held?: boolean;
    /**
     * The reader has answered: the card gives way to one quiet line saying
     * what was done, with Undo where the host can take it back.
     */
    resolution?: SourcingBlockerResolution;
    /** The heading's level: 3 by default, under a page's h1 and a thread's h2. */
    headingLevel?: HeadingLevel;
    labels?: Partial<SourcingBlockerLabels>;
}
/**
 * A search that has stopped on one requirement nobody can meet, put to the
 * person it is run for as a question they can answer in one tap: the
 * question as its heading (`headline`, with the number of people it is
 * about), the requirement in its own labelled box, a line or two of why,
 * then the recommended change as the primary button with the alternatives
 * beside it, one under another on a phone.
 *
 * Once the reader has answered (`resolution`), the card gives way to one
 * quiet line saying what was done, led by a tick and the words, never colour
 * alone, with Undo while the host can still take it back.
 *
 * The host words the headline, the requirement, the reason and every option,
 * and decides what a pick and an undo do: the component holds no search, and
 * names nobody. Every control is a real button, 44px at least on a
 * touchscreen, that grows with its words; the options are in a group named
 * by `labels.options`.
 *
 * The root is marked `data-slot="sourcing-blocker-card"`: a region named by
 * its heading while it asks, with `data-answered` once it offers nothing and
 * `data-resolved` once it shows what was done.
 */
declare function SourcingBlockerCard({ headline, requirement, reason, recommended, alternatives, onPick, held, resolution, headingLevel, labels, ...props }: SourcingBlockerCardProps): react.JSX.Element;

export { SOURCING_BLOCKER_MAX_ALTERNATIVES, SourcingBlockerCard, type SourcingBlockerCardProps, type SourcingBlockerLabels, type SourcingBlockerOption, type SourcingBlockerResolution, sourcingBlockerLabels };
