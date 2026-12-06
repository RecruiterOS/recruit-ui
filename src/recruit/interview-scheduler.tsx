"use client";

import { Alert } from "@epicbagel/saas-kit/primitives/alert";
import { Badge } from "@epicbagel/saas-kit/primitives/badge";
import { Button } from "@epicbagel/saas-kit/primitives/button";
import { DefinitionItem, DefinitionList } from "@epicbagel/saas-kit/primitives/definition-list";
import { Field, FieldGrid, FieldLabel } from "@epicbagel/saas-kit/primitives/field";
import { Heading } from "@epicbagel/saas-kit/primitives/heading";
import { Input } from "@epicbagel/saas-kit/primitives/input";
import { PanelSection } from "@epicbagel/saas-kit/primitives/panel-section";
import { ResourceCard, ResourceCardFooter } from "@epicbagel/saas-kit/primitives/resource-card";
import { Stack } from "@epicbagel/saas-kit/primitives/stack";
import { Text } from "@epicbagel/saas-kit/primitives/text";
import { Textarea } from "@epicbagel/saas-kit/primitives/textarea";
import { useId, useRef, useState, type FormEvent } from "react";
import { useLatestCall } from "./pending-action";

import { WorkflowCandidateHeader, type WorkflowCandidateMedia } from "./workflow-candidate-header";
import { zonedInstant, zonedStamp } from "./zoned-time";

export interface InterviewDetails {
  label: string;
  /** ISO instant, including an offset. */
  scheduledAt: string;
  interviewer: string | null;
  location: string | null;
}

export interface ScheduledInterview extends InterviewDetails {
  id: string;
  version: string;
  status: "SCHEDULED" | "COMPLETED" | "CANCELLED";
  feedback?: string | null;
}

type InterviewEdit = InterviewDetails | { status: "COMPLETED"; feedback: string } | { status: "CANCELLED" };

/** Host-owned wording for the scheduler's fixed parts. */
export interface InterviewSchedulerLabels {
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

const DEFAULT_LABELS: InterviewSchedulerLabels = {
  scheduleTitle: "Schedule an interview",
  schedule: "Schedule interview",
  edit: "Edit interview",
  save: "Save changes",
  recordFeedback: "Record feedback",
  feedbackTitle: "Interview feedback",
  complete: "Complete interview",
  cancel: "Cancel interview",
  cancelTitle: "Cancel this interview?",
  cancelDescription: (candidate) => `Mark this appointment as cancelled on ${candidate}’s application.`,
  confirmCancel: "Confirm cancellation",
  back: "Go back",
  saving: "Saving…",
  name: "Interview name",
  date: (zone) => `Date (${zone})`,
  time: (zone) => `Time (${zone})`,
  interviewer: "Interviewer",
  locationField: "Location or meeting link",
  location: "Location",
  feedback: "Feedback",
  feedbackFrom: (interviewer) => `Feedback from ${interviewer || "the interviewer"}`,
  scheduled: "Scheduled",
  completed: "Completed",
  cancelled: "Cancelled",
  missingDetails: "Enter an interview name, date and time.",
  missingFeedback: "Enter feedback before completing the interview.",
  notEditable: "You can no longer edit this appointment.",
  failed: "Couldn’t save the interview. Try again.",
  timeSkipped: (time, zone) =>
    `${time} doesn’t exist on that date in ${zone}: the clocks go forward over it. Choose another time.`,
  timeRepeated: (booked, which) =>
    `That time happens twice on that date, as the clocks go back. This is the ${which}: ${booked}.`,
};

export interface InterviewSchedulerProps {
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

type Editing = { mode: "details" | "feedback" | "cancel"; original: ScheduledInterview };

function instant(value?: string) {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? date : undefined;
}

function formatTime(date: Date, locale: string, timeZone: string) {
  return new Intl.DateTimeFormat(locale, {
    weekday: "short", day: "numeric", month: "short", year: "numeric",
    hour: "numeric", minute: "2-digit", timeZone, timeZoneName: "short",
  }).format(date);
}

/** A zone's name as the form words it: its IANA name, underscores as spaces. */
const zoneName = (timeZone: string) => timeZone.replaceAll("_", " ");

function InterviewTimeFields({ id, booked, locale, entryZone, timeZone, timeZoneLabel, text }: {
  id: string; booked?: Date; locale: string; entryZone: string; timeZone?: string; timeZoneLabel: string;
  text: InterviewSchedulerLabels;
}) {
  // The entry zone's wall clock at the booked instant, the "Z" standing for the zone.
  const [stamp] = useState(() => (booked ? zonedStamp(entryZone, booked) : ""));
  const [day, setDay] = useState(stamp.slice(0, 10));
  const [time, setTime] = useState(stamp.slice(11, stamp.endsWith(":00.000Z") ? 16 : -1));
  const when = zonedInstant(entryZone, day, time, booked);
  const local = when.instant;
  return (
    <Stack gap="sm">
      <FieldGrid columns={2}>
        <Field>
          <FieldLabel htmlFor={id + "-date"}>{text.date(zoneName(entryZone))}</FieldLabel>
          <Input id={id + "-date"} name="date" type="date" required value={day} onChange={event => setDay(event.target.value)} />
        </Field>
        <Field>
          <FieldLabel htmlFor={id + "-time"}>{text.time(zoneName(entryZone))}</FieldLabel>
          <Input id={id + "-time"} name="time" type="time" step={time.length > 5 ? "any" : 60}
            required value={time} onChange={event => setTime(event.target.value)} />
        </Field>
      </FieldGrid>
      {when.kind === "skipped" && <Text size="sm" tone="destructive" aria-live="polite">
        {text.timeSkipped(time, zoneName(entryZone))}
      </Text>}
      {when.kind === "repeated" && <Text size="sm" tone="muted" aria-live="polite">
        {text.timeRepeated(formatTime(when.instant, locale, entryZone), when.which)}
      </Text>}
      {local && timeZone && timeZone !== entryZone && <Text size="sm" tone="muted" aria-live="polite">
        {timeZoneLabel} · {formatTime(local, locale, timeZone)}
      </Text>}
    </Stack>
  );
}

const STATUS_LABEL = { SCHEDULED: "scheduled", COMPLETED: "completed", CANCELLED: "cancelled" } as const;

/**
 * One appointment on a candidate's application. The host owns persistence
 * and invitations. The form's date and time are in UTC, or in
 * `entryTimeZone`; either way the callbacks receive a UTC instant.
 */
export function InterviewScheduler({ candidate, candidateMedia, role, appointment, defaults, entryTimeZone, timeZone, timeZoneLabel = zoneName(timeZone ?? "UTC"), locale = "en-GB", labels, onSchedule, onUpdate }: InterviewSchedulerProps) {
  const text = { ...DEFAULT_LABELS, ...labels };
  const entryZone = entryTimeZone ?? "UTC";
  const id = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const [edit, setEdit] = useState<Editing | null>(null);
  const [error, setError] = useState("");
  const busy = useRef(false);
  const original = edit?.original;
  const details = original ?? defaults;
  const booked = instant(details?.scheduledAt);
  const viewing = !!appointment && !edit;
  const pickingTime = !viewing && (!edit || edit.mode === "details");

  function finish() {
    setEdit(null);
    setError("");
    requestAnimationFrame(() => heading.current?.focus());
  }

  const { run, pendingArgs } = useLatestCall(async (form: HTMLFormElement) => {
    if (busy.current) return;
    const data = new FormData(form);
    const value = (name: string) => String(data.get(name) ?? "").trim();
    busy.current = true;
    setError("");
    try {
      if (edit && !onUpdate) throw new Error(text.notEditable);
      if (edit?.mode === "feedback") {
        if (!value("feedback")) throw new Error(text.missingFeedback);
        await onUpdate!(edit.original, { status: "COMPLETED", feedback: value("feedback") });
      } else if (edit?.mode === "cancel") {
        await onUpdate!(edit.original, { status: "CANCELLED" });
      } else {
        const when = zonedInstant(entryZone, value("date"), value("time"), booked);
        if (when.kind === "skipped") throw new Error(text.timeSkipped(value("time"), zoneName(entryZone)));
        if (!value("label") || !when.instant) throw new Error(text.missingDetails);
        const next = {
          label: value("label"), scheduledAt: when.instant.toISOString(),
          interviewer: value("interviewer") || null, location: value("location") || null,
        };
        if (original) await onUpdate!(original, next);
        else await onSchedule(next);
      }
      finish();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : text.failed);
    } finally {
      busy.current = false;
    }
  });

  function begin(mode: Editing["mode"]) {
    if (appointment) {
      setError("");
      setEdit({ mode, original: appointment });
    }
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!busy.current) run(event.currentTarget);
  }

  const date = instant(appointment?.scheduledAt);
  const title = viewing ? appointment.label : edit?.mode === "feedback" ? text.feedbackTitle
    : edit?.mode === "cancel" ? text.cancelTitle : edit ? text.edit : text.scheduleTitle;

  return (
    <ResourceCard data-slot="interview-scheduler">
      {candidateMedia && <WorkflowCandidateHeader name={candidate} role={role} media={candidateMedia} />}
      <PanelSection border={candidateMedia ? "top" : "none"} paddingX="lg" paddingTop="lg" paddingBottom="lg">
        <Stack direction="horizontal" justify="between" align="start" wrap gap="sm">
          <Stack gap="xs">
            <Heading level={3} ref={heading} tabIndex={-1}>{title}</Heading>
            {!candidateMedia && <Text size="sm" tone="muted">{candidate} · {role}</Text>}
          </Stack>
          {appointment && <Badge variant="outline">{text[STATUS_LABEL[appointment.status]]}</Badge>}
        </Stack>
      </PanelSection>
      {viewing ? <>
        <PanelSection border="top" paddingX="lg" paddingTop="lg" paddingBottom="lg">
          <Stack gap="md">
            {date && (entryTimeZone === undefined ? <Stack gap="xs">
              {timeZone && timeZone !== "UTC" && <Text size="sm" tone="muted">{timeZoneLabel}</Text>}
              <Text weight="semibold"><time dateTime={appointment.scheduledAt}>{formatTime(date, locale, timeZone ?? "UTC")}</time></Text>
              {timeZone && timeZone !== "UTC" && <Text size="sm" tone="muted">{formatTime(date, locale, "UTC")}</Text>}
            </Stack> : <Stack gap="xs">
              {/* In the zone it was booked in first, then on the second clock. */}
              <Text weight="semibold"><time dateTime={appointment.scheduledAt}>{formatTime(date, locale, entryZone)}</time></Text>
              {timeZone && timeZone !== entryZone && <Text size="sm" tone="muted">
                {timeZoneLabel} · {formatTime(date, locale, timeZone)}
              </Text>}
            </Stack>)}
            <DefinitionList variant="divided">
              {appointment.interviewer && <DefinitionItem label={text.interviewer}>{appointment.interviewer}</DefinitionItem>}
              {appointment.location && <DefinitionItem label={text.location}>{appointment.location}</DefinitionItem>}
              {appointment.feedback && <DefinitionItem label={text.feedback}>{appointment.feedback}</DefinitionItem>}
            </DefinitionList>
          </Stack>
        </PanelSection>
        {onUpdate && appointment.status === "SCHEDULED" && <ResourceCardFooter align="start" wrap>
          <Button size="sm" onClick={() => begin("feedback")}>{text.recordFeedback}</Button>
          <Button size="sm" variant="secondary" onClick={() => begin("details")}>{text.edit}</Button>
          <Button size="sm" variant="ghost" onClick={() => begin("cancel")}>{text.cancel}</Button>
        </ResourceCardFooter>}
      </> : <form onSubmit={submit} key={edit?.mode ?? "create"} aria-busy={!!pendingArgs}>
        <fieldset disabled={!!pendingArgs} className="min-w-0">
          <PanelSection border="top" paddingX="lg" paddingTop="lg" paddingBottom="lg">
            {pickingTime ? <Stack gap="lg">
              <Field>
                <FieldLabel htmlFor={id + "-label"}>{text.name}</FieldLabel>
                <Input id={id + "-label"} name="label" required defaultValue={details?.label} autoFocus={!!edit} />
              </Field>
              <InterviewTimeFields id={id} booked={booked} locale={locale} entryZone={entryZone}
                timeZone={timeZone} timeZoneLabel={timeZoneLabel} text={text} />
              <FieldGrid columns={2}>
                <Field><FieldLabel htmlFor={id + "-who"}>{text.interviewer}</FieldLabel>
                  <Input id={id + "-who"} name="interviewer" defaultValue={details?.interviewer ?? ""} /></Field>
                <Field><FieldLabel htmlFor={id + "-where"}>{text.locationField}</FieldLabel>
                  <Input id={id + "-where"} name="location" defaultValue={details?.location ?? ""} /></Field>
              </FieldGrid>
            </Stack> : edit?.mode === "feedback" ? <Field>
              <FieldLabel htmlFor={id + "-feedback"}>{text.feedbackFrom(original?.interviewer ?? null)}</FieldLabel>
              <Textarea id={id + "-feedback"} name="feedback" required autoFocus defaultValue={original?.feedback ?? ""} />
            </Field> : <Text>{text.cancelDescription(candidate)}</Text>}
            {error && <Alert variant="destructive" marginTop="md">{error}</Alert>}
          </PanelSection>
          <PanelSection border="top" paddingX="lg" paddingTop="md" paddingBottom="md">
            <Stack direction="horizontal" justify="end" wrap gap="sm">
              {edit && <Button type="button" size="sm" variant="secondary" autoFocus={edit.mode === "cancel"} onClick={finish}>{text.back}</Button>}
              <Button type="submit" size="sm" disabled={!!pendingArgs}>
                {pendingArgs ? text.saving : !edit ? text.schedule : edit.mode === "feedback" ? text.complete
                  : edit.mode === "cancel" ? text.confirmCancel : text.save}
              </Button>
            </Stack>
          </PanelSection>
        </fieldset>
      </form>}
    </ResourceCard>
  );
}
