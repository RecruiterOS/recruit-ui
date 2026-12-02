import * as react from 'react';
import { HTMLAttributes, ReactNode, ElementType } from 'react';

/** Host-owned wording for undoing a logged activity. */
interface RecordActivityUndoLabels {
    /** The button's words. */
    undo: ReactNode;
    /** The button's accessible name, from what it undoes, such as "You logged a call". */
    undoName: (subject: string) => string;
    /**
     * Shown beside the button when the undo fails: a line, or a function given
     * what `onUndo` rejected with.
     */
    failed: ReactNode | ((cause: unknown) => ReactNode);
}
interface RecordActivityUndoProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
    /**
     * Takes the activity back. A returned promise holds the button, with a
     * spinner, until it settles; a rejected one shows an error line beside it.
     * The host removes the row once it is undone.
     */
    onUndo: () => unknown;
    /** What it undoes, for the button's accessible name, such as "You logged a call". */
    subject: string;
    labels?: Partial<RecordActivityUndoLabels>;
}
/**
 * Undo for something the recruiter logged by hand, such as "You logged a
 * call": a quiet link-style button, named for what it undoes, with an error
 * line when the undo fails. Pass it as an activity row's `actions` in
 * `CandidateActivityTimeline`, which shows it under the row's title.
 *
 * The host decides which rows can be undone, and for how long. The click
 * never reaches a surrounding clickable card, and the button is at least
 * 44px square on a coarse pointer (a touchscreen). The root is marked
 * `data-slot="record-activity-undo"`.
 */
declare function RecordActivityUndo({ onUndo, subject, labels, ...props }: RecordActivityUndoProps): react.JSX.Element;
/** One thing a recruiter can do in a tap, such as log a call or add a note. */
interface RecordQuickAction {
    /** Tells the action from the others. Marks its button `data-action`. */
    id: string;
    /** The button's words, which also name it. */
    label: string;
    /** The glyph, as a component such as a lucide icon. */
    icon: ElementType;
    /**
     * Runs the action, such as logging a call now or opening the host's note
     * composer. A returned promise holds the button, with a spinner, until it
     * settles.
     */
    onSelect: () => unknown;
    disabled?: boolean;
}
interface RecordQuickActionsProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
    /** The actions, in order. */
    actions: readonly RecordQuickAction[];
    /** The group's accessible name. Defaults to "Quick actions". */
    label?: string;
}
/**
 * The things a recruiter does most on a record, a tap each, such as log a
 * call, log an email, log a message and add a note: a labelled group of
 * outline buttons, each with its glyph and words, that wraps when the row
 * runs out of room. Each button calls the host's `onSelect`; one that
 * returns a promise shows a spinner and is held until it settles.
 *
 * The host decides what each action does: log it at once (and offer
 * `RecordActivityUndo` on the row it adds), or open its own form. Every
 * button is at least 44px square on a coarse pointer (a touchscreen), and
 * its click never reaches a surrounding clickable card. The root is a
 * `group` marked `data-slot="record-quick-actions"`; with no actions it
 * renders nothing.
 */
declare function RecordQuickActions({ actions, label, ...props }: RecordQuickActionsProps): react.JSX.Element | null;

export { RecordActivityUndo, type RecordActivityUndoLabels, type RecordActivityUndoProps, type RecordQuickAction, RecordQuickActions, type RecordQuickActionsProps };
