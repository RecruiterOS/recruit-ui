import * as react from 'react';
import { CandidatePipelineListProps } from './recruit/candidate-pipeline-list.cjs';
import '@epicbagel/saas-kit/primitives/sentiment-dot';
import './recruit/candidate-stage-select.cjs';
import '@epicbagel/saas-kit/primitives/select';
import './candidate-empty-copy-CZmg2ZoX.cjs';

/** Profile media returned with a candidate. Missing images use the kit fallbacks. */
interface WorkflowCandidateMedia {
    photoUrl?: string | null;
    bannerUrl?: string | null;
}

interface InterviewDetails {
    label: string;
    /** ISO instant, including an offset. */
    scheduledAt: string;
    interviewer: string | null;
    location: string | null;
}
interface ScheduledInterview extends InterviewDetails {
    id: string;
    version: string;
    status: "SCHEDULED" | "COMPLETED" | "CANCELLED";
    feedback?: string | null;
}
type InterviewEdit = InterviewDetails | {
    status: "COMPLETED";
    feedback: string;
} | {
    status: "CANCELLED";
};
/** Host-owned wording for the scheduler's fixed parts. */
interface InterviewSchedulerLabels {
    /** Heads the form that books an interview. */
    scheduleTitle: string;
    /** Books it. */
    schedule: string;
    /** Opens a booked interview's details to change, and heads that form. */
    edit: string;
    /** Saves the changed details. */
    save: string;
    /** Opens the feedback form. */
    recordFeedback: string;
    /** Heads the feedback form. */
    feedbackTitle: string;
    /** Saves the feedback and completes the interview. */
    complete: string;
    /** Asks to cancel a booked interview. */
    cancel: string;
    /** Heads the question that follows. */
    cancelTitle: string;
    /** What cancelling does, from the candidate's name. */
    cancelDescription: (candidate: string) => string;
    /** Cancels it. */
    confirmCancel: string;
    /** Leaves a form without saving. */
    back: string;
    /** On the submit button while the host saves. */
    saving: string;
    /** The interview's name field. */
    name: string;
    /**
     * The date and the time fields, from the zone they are in: "UTC", or
     * `entryTimeZone` with its underscores as spaces ("Europe/London").
     */
    date: (zone: string) => string;
    time: (zone: string) => string;
    /** The interviewer: the field, and the fact on a booked interview. */
    interviewer: string;
    /** The location field. */
    locationField: string;
    /** The location on a booked interview. */
    location: string;
    /** The feedback on a completed interview. */
    feedback: string;
    /** The feedback field, from the interviewer's name where there is one. */
    feedbackFrom: (interviewer: string | null) => string;
    /** The three statuses, as the badge words them. */
    scheduled: string;
    completed: string;
    cancelled: string;
    /** A form sent without a name, or without a date and time that read as one. */
    missingDetails: string;
    /** A feedback form sent empty. */
    missingFeedback: string;
    /** An edit sent once the host no longer takes one. */
    notEditable: string;
    /** A save that failed with nothing to say why. */
    failed: string;
    /**
     * A time that doesn't exist on that date in the zone, because the clocks
     * went forward over it: from the time as typed and the zone. Shown under
     * the fields, and in place of a save.
     */
    timeSkipped: (time: string, zone: string) => string;
    /**
     * A time that happens twice on that date in the zone, because the clocks
     * went back over it: from the one that will be booked, written out with
     * its zone, and whether that is the first or the second.
     */
    timeRepeated: (booked: string, which: "first" | "second") => string;
}
interface InterviewSchedulerProps {
    candidate: string;
    candidateMedia?: WorkflowCandidateMedia;
    role: string;
    appointment: ScheduledInterview | null;
    defaults?: Partial<InterviewDetails>;
    /**
     * The IANA zone the form's date and time are in, such as the recruiter's
     * own (Europe/London): the fields show and take that zone's clock, are
     * labelled with it, and the callbacks still receive a UTC instant. A
     * booked interview shows in it too. Left out, the fields are in UTC.
     *
     * A time the zone's clocks skip is refused, with why. A time they show
     * twice is booked as the first, and the form says so; an interview already
     * booked for the second stays there while its time isn't changed.
     */
    entryTimeZone?: string;
    /** Optional second clock for the candidate or interviewer, e.g. America/New_York. */
    timeZone?: string;
    /** Whose local time this is, for example “Sam in New York”. */
    timeZoneLabel?: string;
    locale?: string;
    /** The scheduler's own wording: every heading, field, button, status and error. */
    labels?: Partial<InterviewSchedulerLabels>;
    onSchedule: (details: InterviewDetails) => void | Promise<void>;
    /** Receives the record as it stood when the edit began, including its version. */
    onUpdate?: (original: ScheduledInterview, edit: InterviewEdit) => void | Promise<void>;
}
/**
 * One appointment on a candidate's application. The host owns persistence
 * and invitations. The form's date and time are in UTC, or in
 * `entryTimeZone`; either way the callbacks receive a UTC instant.
 */
declare function InterviewScheduler({ candidate, candidateMedia, role, appointment, defaults, entryTimeZone, timeZone, timeZoneLabel, locale, labels, onSchedule, onUpdate }: InterviewSchedulerProps): react.JSX.Element;

interface JobStatusBlockProps {
    title: string;
    client: string;
    statusLabel: string;
    contact?: string;
    contactPhotoUrl?: string | null;
    /** Supply only while closing is available. The host supplies the saved status. */
    onClose?: () => void | Promise<void>;
}
declare function JobStatusBlock({ title, client, statusLabel, contact, contactPhotoUrl, onClose }: JobStatusBlockProps): react.JSX.Element;
interface PlacementTermsBlockProps {
    candidate: string;
    candidateMedia?: WorkflowCandidateMedia;
    role: string;
    /** Amounts already formatted in the offer currency. */
    salary: string;
    /** The agency's fee. Left out, as for an in-house hire, no fee row is drawn. */
    fee?: string;
    startDate?: string;
}
declare function PlacementTermsBlock({ candidate, candidateMedia, role, salary, fee, startDate }: PlacementTermsBlockProps): react.JSX.Element;

declare function ApplicationPipelineBlock<TStage extends string = string>({ profile, ...list }: CandidatePipelineListProps<TStage> & {
    profile?: WorkflowCandidateMedia & {
        name: string;
    };
}): react.JSX.Element;

export { ApplicationPipelineBlock, type InterviewDetails, InterviewScheduler, type InterviewSchedulerLabels, type InterviewSchedulerProps, JobStatusBlock, type JobStatusBlockProps, PlacementTermsBlock, type PlacementTermsBlockProps, type ScheduledInterview, type WorkflowCandidateMedia };
