import * as react from 'react';
import { Key, ReactNode, HTMLAttributes } from 'react';
import { C as CandidateEmptyCopy } from '../candidate-empty-copy-CZmg2ZoX.cjs';

/** Whether a task still needs doing. */
type RecordTaskStatus = "open" | "done";
/** One task on a record, such as a company, a person or a lead, already worded by the host. */
interface RecordTaskItem {
    /** Unique within the list; the row's React key. */
    id: Key;
    /** What to do, in a line. It names the task's controls, so it is plain text. */
    title: string;
    /** More about it, kept as written: line breaks are preserved. */
    body?: ReactNode;
    /** When it is due, already formatted, such as "Thu 10:00". */
    due?: ReactNode;
    /** The due time as a machine-readable date, such as an ISO string: `due` is then a `time` element. */
    dueDateTime?: string;
    /** Marks the due time past, which the host decides: it shows in the destructive tone, with a word for it. */
    overdue?: boolean;
    /** Who it is for, already resolved to a display name. */
    assignee?: ReactNode;
    status: RecordTaskStatus;
    /** Until when it is snoozed, already formatted. Shown while the task is open. */
    snoozedUntil?: ReactNode;
    /** What it is on, such as "Company", "Contact" or "Lead", as a badge. */
    scope?: ReactNode;
}
/** One choice in a task's snooze menu, such as "Tomorrow". The host turns its id into a time. */
interface RecordTaskSnoozeOption {
    id: string;
    label: ReactNode;
}
/** The snooze menu's choices by default. */
declare const recordTaskSnoozeOptions: readonly RecordTaskSnoozeOption[];
/** Host-owned wording for the task list's fixed parts. */
interface RecordTaskListLabels {
    /** A task's done checkbox, from its title. */
    doneName: (title: string) => string;
    /** The snooze menu button's accessible name and tooltip, from the task's title. */
    snoozeName: (title: string) => string;
    /** The open button's accessible name, from the task's title, for a host that passes `onOpen`. */
    openName: (title: string) => string;
    /** The due line, from the formatted time. */
    due: (when: ReactNode) => ReactNode;
    /** Read before an overdue time by a screen reader, so it isn't told by colour alone. */
    overdue: string;
    /** Read before the assignee by a screen reader. */
    assignee: string;
    /** The snoozed line, from the formatted time. */
    snoozedUntil: (when: ReactNode) => ReactNode;
    /**
     * Shown under a task when saving it fails: a line, or a function given
     * what the callback rejected with.
     */
    failed: ReactNode | ((cause: unknown) => ReactNode);
}
/** A row callback. A returned promise holds the row's controls until it settles. */
type RecordTaskCallback<TTask, TArgs extends unknown[] = []> = (task: TTask, ...args: TArgs) => unknown;
interface RecordTaskListProps<TTask extends RecordTaskItem = RecordTaskItem> extends Omit<HTMLAttributes<HTMLElement>, "title" | "children"> {
    /** The tasks, in the order to show them, usually open ones first by due time. */
    tasks: readonly TTask[];
    /** The section heading. Defaults to "Tasks". */
    title?: ReactNode;
    /** A skeleton row while there are no tasks to show yet, and no count. */
    loading?: boolean;
    /** The blank slate's wording. Defaults to "No tasks yet". */
    empty?: CandidateEmptyCopy;
    /** Beside the heading, such as the host's Add task button. */
    action?: ReactNode;
    /** Adds the done checkbox, called with the task and whether it is now done. */
    onToggleDone?: RecordTaskCallback<TTask, [done: boolean]>;
    /** Adds a snooze menu to each open task, called with the task and the chosen option's id. */
    onSnooze?: RecordTaskCallback<TTask, [optionId: string]>;
    /** The snooze menu's choices. Defaults to `recordTaskSnoozeOptions`. */
    snoozeOptions?: readonly RecordTaskSnoozeOption[];
    /** Makes each title a button that opens the task, such as to edit it. */
    onOpen?: (task: TTask) => void;
    /** The kit PanelSection's divider. Defaults to `bottom`. */
    border?: "none" | "top" | "bottom";
    labels?: Partial<RecordTaskListLabels>;
}
/**
 * The tasks on a record (a company, a person or a lead) as a counted
 * section: each task's done checkbox, its title and body, when it is due
 * (overdue in the destructive tone, with a word for a screen reader), who it
 * is for, until when it is snoozed and what it is on, with a snooze menu on
 * each open task. A skeleton shows while the tasks load, and the kit's empty
 * state when there are none.
 *
 * The host owns the tasks, their order, the snooze times and every save. A
 * callback that returns a promise holds the task's controls until it
 * settles, and the checkbox shows what it sent meanwhile; one that rejects
 * says so under the task. Every control is at least 44px square on a coarse
 * pointer (a touchscreen).
 *
 * The root is the kit PanelSection, a section named by its title and marked
 * `data-slot="record-task-list"`; each task is a list item marked
 * `data-slot="record-task"` with `data-status` and `data-overdue`, and a
 * snooze menu's surface `data-slot="record-task-snooze-menu"`.
 */
declare function RecordTaskList<TTask extends RecordTaskItem = RecordTaskItem>({ tasks, title, loading, empty, action, onToggleDone, onSnooze, snoozeOptions, onOpen, border, labels, ...props }: RecordTaskListProps<TTask>): react.JSX.Element;

export { type RecordTaskCallback, type RecordTaskItem, RecordTaskList, type RecordTaskListLabels, type RecordTaskListProps, type RecordTaskSnoozeOption, type RecordTaskStatus, recordTaskSnoozeOptions };
