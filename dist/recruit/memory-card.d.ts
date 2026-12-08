import * as react from 'react';
import { HTMLAttributes, ReactNode } from 'react';

interface MemoryCardProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
    /** The memory itself: the standing rule or preference, in the words it was saved in. */
    text: ReactNode;
    /** Where it came from, as the host words it ("From the kickoff call notes"). A small muted line under the text. */
    source?: ReactNode;
    /**
     * What kind of memory it is and whose, a small badge each, in order: its
     * category, who it applies to ("Only me", "Shared", or a client's name),
     * how it was saved. The host owns every word.
     */
    badges?: readonly ReactNode[];
    /** After the badges, on their line, such as a link to the conversation it was learned in. */
    link?: ReactNode;
    /**
     * The memory's own controls, in the card's footer at its end, such as
     * Delete and Edit. Left out, the card has no footer: a memory to read,
     * as on a page that only shows them.
     */
    actions?: ReactNode;
}
/**
 * One memory an agent carries between searches, as a card: its words, where
 * they came from, and small badges saying what it is and whose, with the
 * host's controls in the footer. It holds no state and saves nothing: the
 * host owns the record, the wording of every badge, and what Edit and
 * Delete do. The root is the kit Card and keeps the kit's own
 * `data-slot="card"`, which theme stylesheets select on; it is marked
 * `data-memory-card` to tell it from any other card.
 */
declare function MemoryCard({ text, source, badges, link, actions, ...props }: MemoryCardProps): react.JSX.Element;

export { MemoryCard, type MemoryCardProps };
