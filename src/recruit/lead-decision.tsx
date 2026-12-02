"use client";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@epicbagel/saas-kit/primitives/alert-dialog";
import { Button } from "@epicbagel/saas-kit/primitives/button";
import { Icon } from "@epicbagel/saas-kit/primitives/icon";
import { Label } from "@epicbagel/saas-kit/primitives/label";
import { Stack } from "@epicbagel/saas-kit/primitives/stack";
import { Text } from "@epicbagel/saas-kit/primitives/text";
import { ArrowRight, CircleCheck, Loader2, Undo2 } from "lucide-react";
import { useEffect, useId, useRef, useState, type HTMLAttributes, type ReactNode } from "react";

import { CandidateDecisionBar } from "./candidate-decision-bar";
import { CandidateDecisionReasonDialog } from "./candidate-decision-reason-dialog";
import { CandidateStageSelect, type CandidateStageOption } from "./candidate-stage-select";
import { COARSE_POINTER_TOUCH_TARGET } from "./touch-targets";

/**
 * What a recruiter has decided about a lead: go after it (`pursue`), come
 * back to it `later`, drop it (`dismissed`), or how it ended, `won` (it is a
 * client now) or `lost`.
 */
export type LeadDecision = "pursue" | "later" | "dismissed" | "won" | "lost";

/** Whether choosing a decision asks why first. */
export type LeadDecisionReasonRule = "required" | "optional" | "none";

/** One decision a recruiter can choose, as a button. */
export interface LeadDecisionOption<TValue extends string = LeadDecision> {
  value: TValue;
  /** The button's words. */
  label: string;
  /**
   * `required` asks why and won't save without a reason, `optional` asks
   * and saves with or without one, `none` saves at once. Defaults to `none`.
   */
  reason?: LeadDecisionReasonRule;
  /** One-tap reasons for the dialog that asks why, already worded. */
  suggestions?: readonly string[];
  /** `destructive` for a decision that drops the lead: its confirm button in the dialog. */
  tone?: "default" | "destructive";
}

/**
 * The decisions a lead offers by default: Pursue at once, and Later,
 * Dismiss and Lost each with a reason. Won is left to `LeadMoveToClient`,
 * which confirms it and offers Undo.
 */
export const leadDecisionOptions: readonly LeadDecisionOption<LeadDecision>[] = [
  { value: "pursue", label: "Pursue" },
  { value: "later", label: "Later", reason: "required" },
  { value: "dismissed", label: "Dismiss", reason: "required", tone: "destructive" },
  { value: "lost", label: "Lost", reason: "required", tone: "destructive" },
];

/** The lead's stage, as a select beside the decision. */
export interface LeadStageControl<TStage extends string = string> {
  value: TStage;
  /** The stages, in pipeline order. */
  options: readonly CandidateStageOption<TStage>[];
  /** Called with the stage picked; the host saves the move. */
  onChange: (stage: TStage) => void;
}

/** Host-owned wording for the decision control. */
export interface LeadDecisionControlLabels {
  /** The stage select's label. */
  stage: ReactNode;
  /** The decision buttons' group name. */
  decision: string;
  /** The reason dialog's title, from the option's words and the lead's name. */
  reasonTitle: (option: string, subject: string) => ReactNode;
  /** The reason field's placeholder. */
  reasonPlaceholder: string;
  /** The reason dialog's confirm button, from the option's words. */
  confirm: (option: string) => ReactNode;
  /** Before the recorded reason. */
  reason: ReactNode;
  /**
   * Shown when saving fails: a line, or a function given what `onDecide`
   * rejected with, for a host whose rejection says why.
   */
  failed: ReactNode | ((cause: unknown) => ReactNode);
}

const DECISION_LABELS: LeadDecisionControlLabels = {
  stage: "Stage",
  decision: "Decision",
  reasonTitle: (option, subject) => `${option}: ${subject}`,
  reasonPlaceholder: "What decided it?",
  confirm: (option) => `Save ${option}`,
  reason: "Why",
  failed: "That didn't save. Try again.",
};

export interface LeadDecisionControlProps<TValue extends string = LeadDecision, TStage extends string = string>
  extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  /** The lead's name, as the reason dialog says it, such as the company. */
  subject: string;
  /** The decision recorded, if any. Its button shows pressed. */
  value?: TValue | null;
  /** The reason recorded with it, shown under the buttons. */
  reason?: ReactNode;
  /** The decisions to offer, in order. Defaults to `leadDecisionOptions`. */
  options?: readonly LeadDecisionOption<TValue>[];
  /**
   * Saves a decision and its reason (an empty string when none was asked
   * for or given). A decision that asks why calls it from the dialog, which
   * stays open, its buttons held, until a returned promise settles. When it
   * rejects, the dialog closes and an error line shows under the buttons.
   */
  onDecide: (value: TValue, reason: string) => unknown;
  /** The lead's stage, as a select before the decision. */
  stage?: LeadStageControl<TStage>;
  /** After the decision buttons, such as `LeadMoveToClient`. */
  trailing?: ReactNode;
  /** Holds every control, such as while the lead is loading. */
  disabled?: boolean;
  labels?: Partial<LeadDecisionControlLabels>;
}

function shown(node: ReactNode): boolean {
  return node != null && node !== false && node !== "";
}

function isPromiseLike(value: unknown): value is PromiseLike<unknown> {
  return value != null && typeof (value as PromiseLike<unknown>).then === "function";
}

/**
 * Where a lead stands and what the recruiter has decided about it: its stage
 * as a select (`CandidateStageSelect`), then the decisions as one row of
 * pressed-state buttons (`CandidateDecisionBar`), the recorded one pressed,
 * with the reason recorded under them.
 *
 * A decision that asks why (Later, Dismiss and Lost by default) opens
 * `CandidateDecisionReasonDialog` with the option's one-tap reasons, and
 * only then calls `onDecide`; a required reason holds the confirm button
 * until one is typed. Choosing the recorded decision again asks again, to
 * change its reason. While a save is on its way the buttons are held, so
 * two decisions never cross, and one that fails says so under them.
 *
 * The host owns the decisions, the stages, the record and the wording: the
 * component marks nothing recorded before `value` says so. The root is
 * marked `data-slot="lead-decision-control"` with the recorded decision in
 * `data-decision`.
 */
export function LeadDecisionControl<TValue extends string = LeadDecision, TStage extends string = string>({
  subject,
  value = null,
  reason,
  options = leadDecisionOptions as unknown as readonly LeadDecisionOption<TValue>[],
  onDecide,
  stage,
  trailing,
  disabled = false,
  labels,
  ...props
}: LeadDecisionControlProps<TValue, TStage>) {
  const text = { ...DECISION_LABELS, ...labels };
  const stageId = useId();
  const [asking, setAsking] = useState<LeadDecisionOption<TValue> | null>(null);
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState<{ cause: unknown } | null>(null);
  const held = disabled || saving;

  const save = async (option: LeadDecisionOption<TValue>, why: string) => {
    setFailure(null);
    let result: unknown;
    try {
      result = onDecide(option.value, why);
    } catch (cause) {
      setAsking(null);
      setFailure({ cause });
      return;
    }
    if (!isPromiseLike(result)) {
      setAsking(null);
      return;
    }
    setSaving(true);
    try {
      await result;
      setAsking(null);
    } catch (cause) {
      setAsking(null);
      setFailure({ cause });
    } finally {
      setSaving(false);
    }
  };

  const choose = (chosen: TValue) => {
    const option = options.find((candidate) => candidate.value === chosen);
    if (!option || held) return;
    if ((option.reason ?? "none") === "none") {
      void save(option, "");
      return;
    }
    setFailure(null);
    setAsking(option);
  };

  return (
    <Stack data-slot="lead-decision-control" data-decision={value ?? "none"} gap="compact" {...props}>
      {stage ? (
        <Stack direction="horizontal" gap="sm" align="center" wrap>
          <Label htmlFor={stageId} appearance="eyebrow">
            {text.stage}
          </Label>
          <CandidateStageSelect<TStage>
            id={stageId}
            value={stage.value}
            options={stage.options}
            onChange={stage.onChange}
            disabled={disabled}
            controlSize="sm"
            className={COARSE_POINTER_TOUCH_TARGET}
          />
        </Stack>
      ) : null}
      <CandidateDecisionBar<TValue>
        options={options.map((option) => ({ value: option.value, label: option.label }))}
        value={value ?? undefined}
        onChange={choose}
        disabled={held}
        ariaLabel={text.decision}
        layout="inline"
        trailing={trailing}
      />
      {shown(reason) ? (
        <Text size="sm" tone="muted" data-slot="lead-decision-reason">
          <Text as="span" variant="inherit" weight="medium">
            {text.reason}
          </Text>
          <span aria-hidden>: </span>
          {reason}
        </Text>
      ) : null}
      {failure ? (
        <Text size="sm" tone="destructive" role="alert">
          {typeof text.failed === "function" ? text.failed(failure.cause) : text.failed}
        </Text>
      ) : null}
      <CandidateDecisionReasonDialog
        open={asking !== null}
        title={asking ? text.reasonTitle(asking.label, subject) : null}
        suggestions={asking?.suggestions}
        placeholder={text.reasonPlaceholder}
        confirmLabel={asking ? text.confirm(asking.label) : null}
        confirmTone={asking?.tone ?? "default"}
        reasonOptional={asking?.reason === "optional"}
        onSubmit={async (why) => {
          if (asking) await save(asking, why);
        }}
        onClose={() => {
          if (!saving) setAsking(null);
        }}
      />
    </Stack>
  );
}

/** Host-owned wording for moving a lead to the client list. */
export interface LeadMoveToClientLabels {
  /** The button that starts the move. */
  move: ReactNode;
  /** The confirmation's title, from the lead's name. */
  confirmTitle: (subject: string) => ReactNode;
  /** What moving does, under the title. */
  confirmDescription: ReactNode;
  /** The confirmation's confirm button. */
  confirm: ReactNode;
  cancel: ReactNode;
  /** The recorded move, in words. */
  moved: ReactNode;
  /** The undo button's words. */
  undo: ReactNode;
  /** The undo button's accessible name, from the lead's name. */
  undoName: (subject: string) => string;
  /** Shown when the move fails: a line, or a function given what `onMove` rejected with. */
  failed: ReactNode | ((cause: unknown) => ReactNode);
  /** Shown when the undo fails: a line, or a function given what `onUndo` rejected with. */
  undoFailed: ReactNode | ((cause: unknown) => ReactNode);
}

const MOVE_LABELS: LeadMoveToClientLabels = {
  move: "Move to client",
  confirmTitle: (subject) => `Move ${subject} to clients?`,
  confirmDescription: "It leaves the leads board and opens as a client. You can undo this.",
  confirm: "Move to client",
  cancel: "Cancel",
  moved: "Moved to client",
  undo: "Undo",
  undoName: (subject) => `Undo moving ${subject} to clients`,
  failed: "That didn't move. Try again.",
  undoFailed: "That didn't undo. Try again.",
};

export interface LeadMoveToClientProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  /** The lead's name, as the confirmation and the undo button say it. */
  subject: string;
  /** Whether the lead has been moved to the client list (won). The host owns it. */
  moved: boolean;
  /**
   * Moves the lead, once the recruiter confirms. The confirmation stays
   * open, its buttons held, until a returned promise settles; a rejected one
   * keeps it open with an error line, so the recruiter can try again.
   */
  onMove: () => unknown;
  /**
   * Adds Undo once the lead is moved. Its button is held until a returned
   * promise settles; a rejected one shows an error line beside it.
   */
  onUndo?: () => unknown;
  /** Holds the controls, such as while the lead is loading. */
  disabled?: boolean;
  labels?: Partial<LeadMoveToClientLabels>;
}

function failureText(
  wording: ReactNode | ((cause: unknown) => ReactNode),
  failure: { cause: unknown },
): ReactNode {
  return typeof wording === "function" ? wording(failure.cause) : wording;
}

/**
 * Moves a lead to the client list (the decision `won`), with a confirm step
 * and Undo. Before the move it is a button that opens a confirmation; once
 * the host says the lead is `moved`, it shows that in words, as a status a
 * screen reader announces, with Undo beside it when `onUndo` is given.
 *
 * Focus follows the change: to Undo (or the status) once the move is
 * confirmed and the host says it is done, and back to the move button once
 * an undo is. The host owns the record: the component shows the lead moved
 * only when `moved` says so. The root is marked
 * `data-slot="lead-move-to-client"` with `data-moved` once moved; the
 * confirmation is the kit's alert dialog.
 */
export function LeadMoveToClient({
  subject,
  moved,
  onMove,
  onUndo,
  disabled = false,
  labels,
  ...props
}: LeadMoveToClientProps) {
  const text = { ...MOVE_LABELS, ...labels };
  const [confirming, setConfirming] = useState(false);
  const [moving, setMoving] = useState(false);
  const [undoing, setUndoing] = useState(false);
  const [failure, setFailure] = useState<{ cause: unknown } | null>(null);
  const [undoFailure, setUndoFailure] = useState<{ cause: unknown } | null>(null);
  const moveButton = useRef<HTMLButtonElement>(null);
  const undoButton = useRef<HTMLButtonElement>(null);
  const status = useRef<HTMLElement>(null);
  // Where focus goes once the host shows the change this component asked for.
  const focusAfter = useRef<"moved" | "unmoved" | null>(null);
  // What the host says now, for the confirmation closing after this render.
  const movedNow = useRef(moved);
  movedNow.current = moved;

  useEffect(() => {
    if (focusAfter.current === "moved" && moved && !confirming) {
      focusAfter.current = null;
      (undoButton.current ?? status.current)?.focus();
    } else if (focusAfter.current === "unmoved" && !moved) {
      focusAfter.current = null;
      moveButton.current?.focus();
    }
  });

  const confirm = async () => {
    setFailure(null);
    setMoving(true);
    try {
      await onMove();
      focusAfter.current = "moved";
      setConfirming(false);
    } catch (cause) {
      setFailure({ cause });
    } finally {
      setMoving(false);
    }
  };

  const undo = async () => {
    if (!onUndo) return;
    setUndoFailure(null);
    setUndoing(true);
    try {
      await onUndo();
      focusAfter.current = "unmoved";
    } catch (cause) {
      setUndoFailure({ cause });
    } finally {
      setUndoing(false);
    }
  };

  return (
    <Stack
      data-slot="lead-move-to-client"
      data-moved={moved || undefined}
      direction="horizontal"
      gap="sm"
      align="center"
      wrap
      {...props}
    >
      {moved ? (
        <>
          <Stack
            ref={status}
            role="status"
            tabIndex={-1}
            direction="horizontal"
            gap="xs"
            align="center"
            className="focus:outline-hidden"
          >
            <Icon icon={CircleCheck} size="sm" tone="success" />
            <Text as="span" size="sm" weight="medium">
              {text.moved}
            </Text>
          </Stack>
          {onUndo ? (
            <Button
              ref={undoButton}
              type="button"
              variant="ghost"
              size="sm"
              disabled={disabled || undoing}
              aria-label={text.undoName(subject)}
              className={COARSE_POINTER_TOUCH_TARGET}
              onClick={() => void undo()}
            >
              <Icon icon={undoing ? Loader2 : Undo2} size="sm" spin={undoing} />
              {text.undo}
            </Button>
          ) : null}
          {undoFailure ? (
            <Text as="span" size="sm" tone="destructive" role="alert">
              {failureText(text.undoFailed, undoFailure)}
            </Text>
          ) : null}
        </>
      ) : (
        <Button
          ref={moveButton}
          type="button"
          size="sm"
          disabled={disabled}
          className={COARSE_POINTER_TOUCH_TARGET}
          onClick={() => {
            setFailure(null);
            setConfirming(true);
          }}
        >
          {text.move}
          <Icon icon={ArrowRight} size="sm" />
        </Button>
      )}
      <AlertDialog
        open={confirming}
        onOpenChange={(open) => {
          if (!open && !moving) setConfirming(false);
        }}
      >
        <AlertDialogContent
          onCloseAutoFocus={(event) => {
            // The confirmation has no trigger of its own to hand focus back
            // to, so it is placed here: on Undo once the host shows the lead
            // moved, and otherwise back on the move button. A move the host
            // shows later takes focus to Undo then.
            event.preventDefault();
            if (focusAfter.current === "moved" && movedNow.current) {
              focusAfter.current = null;
              (undoButton.current ?? status.current)?.focus();
            } else {
              moveButton.current?.focus();
            }
          }}
        >
          <AlertDialogHeader>
            <AlertDialogTitle>{text.confirmTitle(subject)}</AlertDialogTitle>
            <AlertDialogDescription>{text.confirmDescription}</AlertDialogDescription>
            {failure ? (
              <Text size="sm" tone="destructive" role="alert">
                {failureText(text.failed, failure)}
              </Text>
            ) : null}
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={moving}>{text.cancel}</AlertDialogCancel>
            <Button type="button" grow disabled={moving} onClick={() => void confirm()}>
              {moving ? <Icon icon={Loader2} size="sm" spin /> : null}
              {text.confirm}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Stack>
  );
}
