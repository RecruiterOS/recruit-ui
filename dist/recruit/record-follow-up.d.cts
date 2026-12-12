import * as react from 'react';
import { HTMLAttributes, ReactNode } from 'react';
import { LeadContactChannel, LeadContactChannelsLabels } from './lead-header.cjs';
import { RecordNextStepProps, RecordNextStepLabelOverrides } from './record-next-step.cjs';

/** One of the last things said with a person, already worded by the host. */
interface RecordFollowUpMessage {
    /** Unique within the card; the row's React key. */
    id: string;
    /** What it was and which way it went, such as "LinkedIn message from them" (`recordTouchTitle` gives it). */
    label: string;
    /** When, already formatted, or a node such as `RelativeDate`. */
    when?: ReactNode;
    /** What was said, kept as written and cut to four lines. */
    body?: string;
}
/** A message drafted to a person, ready to copy. */
interface RecordFollowUpDraft {
    /** Whose draft it is, such as "Your draft" or "Draft by your agent". */
    title: ReactNode;
    /** When it was written, already formatted, or a node such as `RelativeDate`. */
    when?: ReactNode;
    /** The message, shown whole over its Copy. */
    message: string;
    /** The subject of the email version. Shown only with `email`. */
    subject?: string;
    /** The same message as an email, folded under "Email version" with a Copy of its own. */
    email?: string;
    /** Called by "Edit draft". Left out, there is no edit button. */
    onEdit?: () => void;
}
/** Why to contact a person now: `RecordNextStep`'s display values. */
type RecordFollowUpReason = Pick<RecordNextStepProps, "step" | "urgency" | "due" | "dueDateTime" | "icon">;
/** Host-owned wording for the follow-up card's fixed parts. */
interface RecordFollowUpCardLabels {
    /** The Open button's words. */
    open: ReactNode;
    /** The Open button's accessible name, from the person's name. */
    openName: (name: string) => string;
    /** The list of the last things said, for a screen reader. */
    messages: string;
    /** The draft's edit button. */
    editDraft: ReactNode;
    /** The Copy under the drafted message. */
    copyMessage: ReactNode;
    /** Any Copy once its text is on the clipboard. */
    copied: ReactNode;
    /** The toggle over the draft's email version. */
    emailVersion: ReactNode;
    /** The Copy under the email version's subject. */
    copySubject: ReactNode;
    /** The Copy under the email version's body. */
    copyEmail: ReactNode;
    /** The reason's wording, passed to `RecordNextStep`. */
    reason: RecordNextStepLabelOverrides;
    /** The contact channels' wording, passed to `LeadContactChannels`. */
    channels: Partial<LeadContactChannelsLabels>;
}
interface RecordFollowUpCardProps extends Omit<HTMLAttributes<HTMLElement>, "children" | "about"> {
    /** The person's name: the card's heading, and what its Open button is named for. */
    name: string;
    /** Their face. Left out, the kit PersonAvatar is drawn from `name` and `photoUrl`, at 40px. */
    avatar?: ReactNode;
    /** Their photo, for the default avatar. Without one it shows their initials. */
    photoUrl?: string | null;
    /** Their title and company, in a line, such as "VP Sales at Northwind Example". */
    headline?: string;
    /** What they are on, in a line: the job or deal, its stage, and how many more. */
    about?: ReactNode;
    /** Why to contact them now, with how pressing it is: `RecordNextStep`'s display values. */
    reason: RecordFollowUpReason;
    /** A muted line about the last contact when it is not among `messages`. */
    lastContact?: ReactNode;
    /** The last things said, newest first. The host passes as many as it wants shown (usually two). */
    messages?: readonly RecordFollowUpMessage[];
    /** The ways to reach them: `LeadContactChannels`' values. */
    channels?: readonly LeadContactChannel[];
    /** A drafted message to copy, with an email version if there is one. */
    draft?: RecordFollowUpDraft;
    /** The host's buttons for this person, such as Set next step, Write a draft and Skip. */
    actions?: ReactNode;
    /** The host's one-tap logging, such as `RecordQuickActions`. */
    log?: ReactNode;
    /**
     * Once the person is dealt with (a contact logged, a skip): shown in place
     * of the draft, the actions and the logging, such as "Logged a call" with
     * a `RecordActivityUndo`. The card is then marked `data-done`.
     */
    notice?: ReactNode;
    /** Opens the person or the deal. Left out, there is no Open button. */
    onOpen?: () => void;
    /**
     * The name heading's level, 3 by default, to fit the page's outline. It
     * keeps the same size at every level.
     */
    titleLevel?: 2 | 3 | 4 | 5;
    labels?: Partial<RecordFollowUpCardLabels>;
}
/**
 * One person a recruiter should contact today, and why, as a card on a
 * to-do list: who they are and what they are on, the reason with how
 * pressing it is (`RecordNextStep`), the last things said, the ways to reach
 * them (`LeadContactChannels`), a drafted message to copy, with its email
 * version folded under it, and the host's own controls: its buttons
 * (`actions`) and its one-tap logging (`log`). Once the person is dealt
 * with, the host's `notice` takes the place of the draft and the controls.
 * Every part but the name and the reason is optional and shows only when
 * given.
 *
 * The host owns the list, who is on it and why, every word and date, the
 * draft and what each control does: the card holds no state of its own
 * beyond its Copy buttons and the email version's toggle. A long name,
 * address or message wraps inside the card. Every control is at least 44px
 * tall on a coarse pointer (a touchscreen), the host's included, and a
 * click on a control inside the card never reaches the card's own `onClick`
 * or a clickable parent.
 *
 * The root is an `article` named by the person and marked
 * `data-slot="record-follow-up-card"`, with the reason's urgency in
 * `data-urgency` and `data-done` once there is a `notice`; the card inside
 * it is the kit's Card, which keeps its own `data-slot`. The last things
 * said are a list marked `data-slot="record-follow-up-messages"`, the draft
 * `record-follow-up-draft`, and the notice, the actions and the logging
 * `record-follow-up-notice`, `record-follow-up-actions` and
 * `record-follow-up-log`; the two lines of the host's own words are
 * `record-follow-up-about` and `record-follow-up-last-contact`.
 */
declare function RecordFollowUpCard({ name, avatar, photoUrl, headline, about, reason, lastContact, messages, channels, draft, actions, log, notice, onOpen, titleLevel, labels, onClick, ...props }: RecordFollowUpCardProps): react.JSX.Element;
/** One thing to do about someone who has not answered, such as "Bump once more" or "Let it go". */
interface RecordFollowUpChoice {
    /** Tells the choice from the others. Marks its button `data-choice`. */
    id: string;
    /** The button's words. */
    label: string;
    /**
     * Runs the choice. A returned promise holds every button on the row, with
     * a spinner on this one, until it settles; a rejected one shows an error
     * line under the row.
     */
    onSelect: () => unknown;
    /** The one to prefer: drawn as the default button, the rest outlined. */
    isSuggested?: boolean;
    disabled?: boolean;
}
/** Host-owned wording for a follow-up row's fixed parts. */
interface RecordFollowUpRowLabels {
    /**
     * A choice's accessible name, from its words and the person's name, so two
     * rows' buttons aren't told apart by position alone.
     */
    choiceName: (label: string, name: string) => string;
    /**
     * Shown under the row when a choice fails: a line, or a function given
     * what `onSelect` rejected with.
     */
    failed: ReactNode | ((cause: unknown) => ReactNode);
}
interface RecordFollowUpRowProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
    /** The person's name, on the row's first line. It names the row's buttons. */
    name: string;
    /** Their company, after the name on its line. */
    company?: ReactNode;
    /** A muted line under the name, such as "Head of Sales · 2 messages, no reply · last 9 days ago". */
    detail?: ReactNode;
    /** What can be done, in order, a button each. Usually two, one of them suggested. */
    choices: readonly RecordFollowUpChoice[];
    /** A rule over the row, with room under it, for rows listed one under another. Defaults to `top`. */
    border?: "top" | "none";
    /** The root element: a `div` (the default), or an `li` in the host's own list. */
    as?: "div" | "li";
    labels?: Partial<RecordFollowUpRowLabels>;
}
/**
 * Someone who has not answered, in a line, with the choices about them: who
 * they are and where, a muted line of context, and a button for each
 * choice, the suggested one drawn as the default button and the rest
 * outlined. The row wraps: on a phone the buttons sit under the name. With
 * `border="top"`, the default, a rule and a little room sit over the row;
 * the host's list sets the gap under it.
 *
 * The host owns the choices and what each does. One that returns a promise
 * holds every button on the row, with a spinner on the one chosen, until it
 * settles; one that rejects, or throws, says so under the row. Every button
 * is at least 44px square on a coarse pointer (a touchscreen), is named for
 * the person as well as the choice, and its click never reaches a
 * surrounding clickable parent.
 *
 * The root is marked `data-slot="record-follow-up-row"`, and is `aria-busy`
 * while a choice is saving; each button carries its choice in `data-choice`
 * and `data-suggested` on the suggested one.
 */
declare function RecordFollowUpRow({ name, company, detail, choices, border, as, labels, ...props }: RecordFollowUpRowProps): react.JSX.Element;

export { RecordFollowUpCard, type RecordFollowUpCardLabels, type RecordFollowUpCardProps, type RecordFollowUpChoice, type RecordFollowUpDraft, type RecordFollowUpMessage, type RecordFollowUpReason, RecordFollowUpRow, type RecordFollowUpRowLabels, type RecordFollowUpRowProps };
