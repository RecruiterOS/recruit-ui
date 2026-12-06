import * as react from 'react';
import { HTMLAttributes, ReactNode } from 'react';
import { CandidateStageOption } from './candidate-stage-select.cjs';
import '@epicbagel/saas-kit/primitives/select';

/**
 * What a recruiter has decided about a lead: go after it (`pursue`), come
 * back to it `later`, drop it (`dismissed`), or how it ended, `won` (it is a
 * client now) or `lost`.
 */
type LeadDecision = "pursue" | "later" | "dismissed" | "won" | "lost";
/** Whether choosing a decision asks why first. */
type LeadDecisionReasonRule = "required" | "optional" | "none";
/** One decision a recruiter can choose, as a button. */
interface LeadDecisionOption<TValue extends string = LeadDecision> {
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
declare const leadDecisionOptions: readonly LeadDecisionOption<LeadDecision>[];
/** The lead's stage, as a select beside the decision. */
interface LeadStageControl<TStage extends string = string> {
    value: TStage;
    /** The stages, in pipeline order. */
    options: readonly CandidateStageOption<TStage>[];
    /** Called with the stage picked; the host saves the move. */
    onChange: (stage: TStage) => void;
}
/** Host-owned wording for the decision control. */
interface LeadDecisionControlLabels {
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
interface LeadDecisionControlProps<TValue extends string = LeadDecision, TStage extends string = string> extends Omit<HTMLAttributes<HTMLElement>, "children"> {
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
declare function LeadDecisionControl<TValue extends string = LeadDecision, TStage extends string = string>({ subject, value, reason, options, onDecide, stage, trailing, disabled, labels, ...props }: LeadDecisionControlProps<TValue, TStage>): react.JSX.Element;
/** Host-owned wording for moving a lead to the client list. */
interface LeadMoveToClientLabels {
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
interface LeadMoveToClientProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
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
declare function LeadMoveToClient({ subject, moved, onMove, onUndo, disabled, labels, ...props }: LeadMoveToClientProps): react.JSX.Element;

export { type LeadDecision, LeadDecisionControl, type LeadDecisionControlLabels, type LeadDecisionControlProps, type LeadDecisionOption, type LeadDecisionReasonRule, LeadMoveToClient, type LeadMoveToClientLabels, type LeadMoveToClientProps, type LeadStageControl, leadDecisionOptions };
