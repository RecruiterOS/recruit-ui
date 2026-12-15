import * as react from 'react';
import { HTMLAttributes, ReactNode } from 'react';
import { HeadingLevel } from '@epicbagel/saas-kit/primitives/heading';

/** One way through a blocked search: a button the reader can pick. */
interface SourcingBlockerOption {
    /** Tells the option from the others, and tells the host which was picked. */
    id: string;
    /** The button's words, already worded by the host: "Ask about growth on the first call". */
    label: ReactNode;
}
/** Host-owned wording for the card's fixed parts. */
interface SourcingBlockerLabels {
    /** The card's heading: the no, said first. */
    headline: ReactNode;
    /** How many people were judged, given the count: "13 strong people". */
    judged: (count: number) => string;
    /** How many of them can be sent, given the count: "0 I can send you". */
    confirmed: (count: number) => string;
    /** Leads into the requirement that cut them. */
    lead: ReactNode;
    /** Marks the recommended option, given who recommends it: "Scout's pick". */
    pick: (agentName: string) => string;
    /** The accessible name of the options, as a group. */
    options: string;
}
declare const sourcingBlockerLabels: Readonly<SourcingBlockerLabels>;
/** The most alternatives the card offers beside the recommended one. */
declare const SOURCING_BLOCKER_MAX_ALTERNATIVES = 3;
interface SourcingBlockerCardProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
    /** Who ran the search, for the mark on the recommended option ("Scout's pick"). */
    agentName: string;
    /** How many people the run judged. */
    judged: number;
    /** How many of them met the requirement, and so can be sent: usually none. */
    confirmed: number;
    /** The requirement that cut them, in the brief's own words. Shown quoted. */
    requirement: ReactNode;
    /** One line on why it can't be met, such as why it can't be seen on a profile. */
    reason?: ReactNode;
    /** The one change whoever ran the search recommends: the card's primary button. */
    recommended: SourcingBlockerOption;
    /** Other ways through, such as keeping the requirement, loosening it or pausing: the first three show. */
    alternatives?: readonly SourcingBlockerOption[];
    /**
     * Takes the option the reader picked. While a promise it returns is
     * pending every option is held. Without it the card states the blocker
     * and offers nothing, as it does once the reader has answered.
     */
    onPick?: (option: SourcingBlockerOption) => unknown;
    /** Holds every option, such as while a reply is already on its way. */
    held?: boolean;
    /** The heading's level: 3 by default, under a page's h1 and a thread's h2. */
    headingLevel?: HeadingLevel;
    labels?: Partial<SourcingBlockerLabels>;
}
/**
 * A search that has stopped on one requirement nobody can meet, said plainly
 * to the person it is run for: the no first (`labels.headline`), then the
 * numbers (how many people were judged, how many can be sent), the
 * requirement that cut them, quoted, and one line of why. Under that, one
 * primary button with the change recommended, marked as the pick in words
 * (`labels.pick`), and up to three quieter ones.
 *
 * The host words the requirement, the reason and every option, and decides
 * what a pick does (`onPick`): the component holds no search. It names nobody
 * who was judged. Every option is a real button, 44px at least on a
 * touchscreen, that grows with its words; the alternatives sit side by side
 * where there is room and one under another on a phone. They are in a group
 * named by `labels.options`, and nothing is told by colour alone.
 *
 * The root is a region named by its heading, marked
 * `data-slot="sourcing-blocker-card"`, with `data-answered` once it offers
 * nothing.
 */
declare function SourcingBlockerCard({ agentName, judged, confirmed, requirement, reason, recommended, alternatives, onPick, held, headingLevel, labels, ...props }: SourcingBlockerCardProps): react.JSX.Element;

export { SOURCING_BLOCKER_MAX_ALTERNATIVES, SourcingBlockerCard, type SourcingBlockerCardProps, type SourcingBlockerLabels, type SourcingBlockerOption, sourcingBlockerLabels };
