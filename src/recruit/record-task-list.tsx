"use client";

import { Badge } from "@epicbagel/saas-kit/primitives/badge";
import { Button } from "@epicbagel/saas-kit/primitives/button";
import { Checkbox } from "@epicbagel/saas-kit/primitives/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@epicbagel/saas-kit/primitives/dropdown-menu";
import { EmptyState } from "@epicbagel/saas-kit/primitives/empty-state";
import { FlexItem } from "@epicbagel/saas-kit/primitives/flex-item";
import { Icon } from "@epicbagel/saas-kit/primitives/icon";
import { PanelSection } from "@epicbagel/saas-kit/primitives/panel-section";
import { SectionHeader } from "@epicbagel/saas-kit/primitives/section-header";
import { Skeleton } from "@epicbagel/saas-kit/primitives/skeleton";
import { Stack } from "@epicbagel/saas-kit/primitives/stack";
import { Text } from "@epicbagel/saas-kit/primitives/text";
import { AlarmClock, CalendarClock, ListChecks, Loader2, UserRound } from "lucide-react";
import { useId, type HTMLAttributes, type Key, type ReactNode } from "react";

import type { CandidateEmptyCopy } from "./candidate-empty-copy";
import { useLatestCall } from "./pending-action";
import { COARSE_POINTER_TOUCH_TARGET } from "./touch-targets";

/** Whether a task still needs doing. */
export type RecordTaskStatus = "open" | "done";

/** One task on a record, such as a company, a person or a lead, already worded by the host. */
export interface RecordTaskItem {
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
export interface RecordTaskSnoozeOption {
  id: string;
  label: ReactNode;
}

/** The snooze menu's choices by default. */
export const recordTaskSnoozeOptions: readonly RecordTaskSnoozeOption[] = [
  { id: "later-today", label: "Later today" },
  { id: "tomorrow", label: "Tomorrow" },
  { id: "next-week", label: "Next week" },
];

/** Host-owned wording for the task list's fixed parts. */
export interface RecordTaskListLabels {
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

const LABELS: RecordTaskListLabels = {
  doneName: (title) => `Done: ${title}`,
  snoozeName: (title) => `Snooze ${title}`,
  openName: (title) => `Open ${title}`,
  due: (when) => <>Due {when}</>,
  overdue: "Overdue",
  assignee: "For",
  snoozedUntil: (when) => <>Snoozed until {when}</>,
  failed: "That didn't save. Try again.",
};

/** A row callback. A returned promise holds the row's controls until it settles. */
export type RecordTaskCallback<TTask, TArgs extends unknown[] = []> = (task: TTask, ...args: TArgs) => unknown;

export interface RecordTaskListProps<TTask extends RecordTaskItem = RecordTaskItem>
  extends Omit<HTMLAttributes<HTMLElement>, "title" | "children"> {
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

function shown(node: ReactNode): boolean {
  return node != null && node !== false && node !== "";
}

interface RecordTaskRowProps<TTask extends RecordTaskItem> {
  task: TTask;
  onToggleDone?: RecordTaskCallback<TTask, [done: boolean]>;
  onSnooze?: RecordTaskCallback<TTask, [optionId: string]>;
  snoozeOptions: readonly RecordTaskSnoozeOption[];
  onOpen?: (task: TTask) => void;
  text: RecordTaskListLabels;
}

function RecordTaskRow<TTask extends RecordTaskItem>({
  task,
  onToggleDone,
  onSnooze,
  snoozeOptions,
  onOpen,
  text,
}: RecordTaskRowProps<TTask>) {
  const toggle = useLatestCall(onToggleDone && ((done: boolean) => onToggleDone(task, done)));
  const snooze = useLatestCall(onSnooze && ((option: string) => onSnooze(task, option)));
  const busy = toggle.pendingArgs !== null || snooze.pendingArgs !== null;
  const failure = snooze.failure ?? toggle.failure;
  // While a toggle saves, the box shows what it sent.
  const done = toggle.pendingArgs ? toggle.pendingArgs[0] : task.status === "done";
  const Due = task.dueDateTime ? "time" : "span";

  const meta = [
    shown(task.due) ? (
      <Stack
        key="due"
        as="span"
        direction="horizontal"
        gap="xs"
        align="center"
        tone={task.overdue && !done ? "destructive" : "inherit"}
      >
        <Icon icon={CalendarClock} size="xs" />
        <span>
          {task.overdue && !done ? <span className="sr-only">{`${text.overdue}: `}</span> : null}
          {text.due(<Due {...(task.dueDateTime ? { dateTime: task.dueDateTime } : {})}>{task.due}</Due>)}
        </span>
      </Stack>
    ) : null,
    shown(task.assignee) ? (
      <Stack key="assignee" as="span" direction="horizontal" gap="xs" align="center">
        <Icon icon={UserRound} size="xs" />
        <span>
          <span className="sr-only">{`${text.assignee} `}</span>
          {task.assignee}
        </span>
      </Stack>
    ) : null,
    shown(task.snoozedUntil) && !done ? (
      <Stack key="snoozed" as="span" direction="horizontal" gap="xs" align="center">
        <Icon icon={AlarmClock} size="xs" />
        <span>{text.snoozedUntil(task.snoozedUntil)}</span>
      </Stack>
    ) : null,
    shown(task.scope) ? (
      <Badge key="scope" as="span" variant="outline" size="micro" weight="normal">
        {task.scope}
      </Badge>
    ) : null,
  ].filter((part) => part !== null);

  return (
    <Stack
      as="li"
      data-slot="record-task"
      data-status={done ? "done" : "open"}
      data-overdue={(task.overdue && !done) || undefined}
      aria-busy={busy || undefined}
      direction="horizontal"
      gap="sm"
      align="start"
      paddingY="sm"
    >
      {onToggleDone ? (
        // The label is the checkbox's tap area: 44px on a touchscreen, the box itself drawn small.
        <label className={`inline-flex shrink-0 items-center justify-center pt-0.5 ${COARSE_POINTER_TOUCH_TARGET}`}>
          <Checkbox
            shape="circle"
            checked={done}
            disabled={busy}
            aria-label={text.doneName(task.title)}
            onCheckedChange={(checked) => toggle.run(checked === true)}
          />
        </label>
      ) : null}
      <FlexItem grow minWidth="zero">
        {onOpen ? (
          <Button
            type="button"
            variant="link"
            size="bare"
            align="start"
            textAlign="start"
            aria-label={text.openName(task.title)}
            className="max-w-full"
            onClick={() => onOpen(task)}
          >
            <Text
              as="span"
              variant="inherit"
              size="sm"
              weight="medium"
              decoration={done ? "line-through" : "none"}
              tone={done ? "muted" : "inherit"}
            >
              {task.title}
            </Text>
          </Button>
        ) : (
          <Text
            size="sm"
            weight="medium"
            decoration={done ? "line-through" : "none"}
            tone={done ? "muted" : "inherit"}
          >
            {task.title}
          </Text>
        )}
        {shown(task.body) ? (
          <Text size="xs" tone="muted" whitespace="pre-wrap" lineClamp={2} marginTop="tight">
            {task.body}
          </Text>
        ) : null}
        {meta.length > 0 ? (
          <Stack direction="horizontal" gap="compact" align="center" wrap marginTop="xs" textSize="xs" tone="muted">
            {meta}
          </Stack>
        ) : null}
        {failure ? (
          <Text size="xs" tone="destructive" marginTop="xs" role="alert">
            {typeof text.failed === "function" ? text.failed(failure.cause) : text.failed}
          </Text>
        ) : null}
      </FlexItem>
      {onSnooze && !done && snoozeOptions.length > 0 ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              shrink
              disabled={busy}
              title={text.snoozeName(task.title)}
              aria-label={text.snoozeName(task.title)}
              className={COARSE_POINTER_TOUCH_TARGET}
            >
              <Icon
                icon={snooze.pendingArgs ? Loader2 : AlarmClock}
                size="sm"
                spin={snooze.pendingArgs !== null}
              />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" data-slot="record-task-snooze-menu">
            {snoozeOptions.map((option) => (
              <DropdownMenuItem key={option.id} onSelect={() => snooze.run(option.id)}>
                {option.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
    </Stack>
  );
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
export function RecordTaskList<TTask extends RecordTaskItem = RecordTaskItem>({
  tasks,
  title = "Tasks",
  loading = false,
  empty = { title: "No tasks yet" },
  action,
  onToggleDone,
  onSnooze,
  snoozeOptions = recordTaskSnoozeOptions,
  onOpen,
  border = "bottom",
  labels,
  ...props
}: RecordTaskListProps<TTask>) {
  const text = { ...LABELS, ...labels };
  const titleId = useId();
  const count = tasks.length;

  return (
    <PanelSection data-slot="record-task-list" aria-labelledby={titleId} border={border} {...props}>
      <SectionHeader
        id={titleId}
        label={title}
        count={!loading && count > 0 ? count : undefined}
        action={action}
      />
      {loading && count === 0 ? (
        <Stack gap="sm">
          <Skeleton preset="row" />
        </Stack>
      ) : count === 0 ? (
        <EmptyState
          variant="empty"
          size="inline"
          icon={ListChecks}
          title={empty.title}
          // Without host wording, no description: the kit's generic one
          // ("Get started by creating...") doesn't fit a list of tasks.
          description={empty.description ?? ""}
        />
      ) : (
        <Stack as="ul" gap="none" divided>
          {tasks.map((task) => (
            <RecordTaskRow
              key={task.id}
              task={task}
              onToggleDone={onToggleDone}
              onSnooze={onSnooze}
              snoozeOptions={snoozeOptions}
              onOpen={onOpen}
              text={text}
            />
          ))}
        </Stack>
      )}
    </PanelSection>
  );
}
