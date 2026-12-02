"use client";

import { Button } from "@epicbagel/saas-kit/primitives/button";
import { Icon } from "@epicbagel/saas-kit/primitives/icon";
import { Stack } from "@epicbagel/saas-kit/primitives/stack";
import { Text } from "@epicbagel/saas-kit/primitives/text";
import { Loader2, Undo2 } from "lucide-react";
import type { ElementType, HTMLAttributes, MouseEvent, ReactNode } from "react";

import { useLatestCall } from "./pending-action";
import { COARSE_POINTER_TOUCH_TARGET } from "./touch-targets";

/** Host-owned wording for undoing a logged activity. */
export interface RecordActivityUndoLabels {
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

const UNDO_LABELS: RecordActivityUndoLabels = {
  undo: "Undo",
  undoName: (subject) => `Undo: ${subject}`,
  failed: "That didn't undo. Try again.",
};

export interface RecordActivityUndoProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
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
export function RecordActivityUndo({ onUndo, subject, labels, ...props }: RecordActivityUndoProps) {
  const text = { ...UNDO_LABELS, ...labels };
  const { pendingArgs, failure, run } = useLatestCall(onUndo);
  const undoing = pendingArgs !== null;

  return (
    <Stack data-slot="record-activity-undo" direction="horizontal" gap="sm" align="center" wrap {...props}>
      <Button
        type="button"
        variant="link-muted"
        size="bare"
        disabled={undoing}
        aria-label={text.undoName(subject)}
        className={COARSE_POINTER_TOUCH_TARGET}
        onClick={(event: MouseEvent<HTMLButtonElement>) => {
          event.stopPropagation();
          run();
        }}
      >
        <Icon icon={undoing ? Loader2 : Undo2} size="xs" spin={undoing} />
        <Text as="span" variant="inherit" size="xs">
          {text.undo}
        </Text>
      </Button>
      {failure ? (
        <Text as="span" size="xs" tone="destructive" role="alert">
          {typeof text.failed === "function" ? text.failed(failure.cause) : text.failed}
        </Text>
      ) : null}
    </Stack>
  );
}

/** One thing a recruiter can do in a tap, such as log a call or add a note. */
export interface RecordQuickAction {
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

export interface RecordQuickActionsProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  /** The actions, in order. */
  actions: readonly RecordQuickAction[];
  /** The group's accessible name. Defaults to "Quick actions". */
  label?: string;
}

function QuickActionButton({ action }: { action: RecordQuickAction }) {
  const { pendingArgs, run } = useLatestCall(action.onSelect);
  const pending = pendingArgs !== null;
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      data-action={action.id}
      disabled={action.disabled || pending}
      aria-busy={pending || undefined}
      className={COARSE_POINTER_TOUCH_TARGET}
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        event.stopPropagation();
        run();
      }}
    >
      <Icon icon={pending ? Loader2 : action.icon} size="sm" spin={pending} />
      {action.label}
    </Button>
  );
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
export function RecordQuickActions({ actions, label = "Quick actions", ...props }: RecordQuickActionsProps) {
  if (actions.length === 0) return null;
  return (
    <Stack
      data-slot="record-quick-actions"
      role="group"
      aria-label={label}
      direction="horizontal"
      gap="sm"
      align="center"
      wrap
      {...props}
    >
      {actions.map((action) => (
        <QuickActionButton key={action.id} action={action} />
      ))}
    </Stack>
  );
}
