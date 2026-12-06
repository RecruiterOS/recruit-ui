"use client";
import {
  CandidateProfileHeader
} from "./chunk-D6N35K23.js";
import {
  useLatestCall
} from "./chunk-WMD6M2IP.js";
import "./chunk-WJ22QD5G.js";
import {
  CandidatePipelineList
} from "./chunk-ERWPC67G.js";
import "./chunk-VOKP2HLR.js";

// src/recruit/interview-scheduler.tsx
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
import { Text as Text2 } from "@epicbagel/saas-kit/primitives/text";
import { Textarea } from "@epicbagel/saas-kit/primitives/textarea";
import { useId, useRef, useState as useState2 } from "react";

// src/recruit/workflow-candidate-header.tsx
import { Image } from "@epicbagel/saas-kit/primitives/image";
import { PersonAvatar } from "@epicbagel/saas-kit/primitives/person-avatar";
import { Text } from "@epicbagel/saas-kit/primitives/text";
import { useState } from "react";
import { jsx } from "react/jsx-runtime";
function WorkflowCandidateHeader({ name, media, role, eyebrow }) {
  const [failedBanner, setFailedBanner] = useState();
  const banner = media.bannerUrl;
  const cover = banner && banner !== failedBanner ? /* @__PURE__ */ jsx(Image, { src: banner, alt: "", fit: "cover", onError: () => setFailedBanner(banner) }) : void 0;
  return /* @__PURE__ */ jsx(
    CandidateProfileHeader,
    {
      name,
      avatar: /* @__PURE__ */ jsx(PersonAvatar, { name, photoUrl: media.photoUrl, size: 48, decorative: true }),
      cover,
      coverSize: "compact",
      titleLevel: 3,
      eyebrow,
      meta: role && /* @__PURE__ */ jsx(Text, { size: "sm", tone: "muted", children: role })
    }
  );
}

// src/recruit/zoned-time.ts
var DAY = 24 * 60 * 60 * 1e3;
var LAST_INSTANT = 864e13;
var clocks = /* @__PURE__ */ new Map();
function clock(timeZone) {
  let format = clocks.get(timeZone);
  if (!format) {
    format = new Intl.DateTimeFormat("en-US", {
      timeZone,
      calendar: "gregory",
      numberingSystem: "latn",
      hourCycle: "h23",
      era: "short",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });
    clocks.set(timeZone, format);
  }
  return format;
}
function zoneOffset(timeZone, instant2) {
  if (timeZone === "UTC") return 0;
  const part = {};
  for (const { type, value } of clock(timeZone).formatToParts(instant2)) part[type] = value;
  const year = part.era === "BC" ? 1 - Number(part.year) : Number(part.year);
  const wall = /* @__PURE__ */ new Date(0);
  wall.setUTCFullYear(year, Number(part.month) - 1, Number(part.day));
  wall.setUTCHours(Number(part.hour), Number(part.minute), Number(part.second), 0);
  return wall.getTime() - Math.floor(instant2 / 1e3) * 1e3;
}
function zonedStamp(timeZone, instant2) {
  return new Date(instant2.getTime() + zoneOffset(timeZone, instant2.getTime())).toISOString();
}
function zonedInstant(timeZone, date, time, keep) {
  const wall = Date.parse(`${date}T${time}Z`);
  if (!Number.isFinite(wall)) return { kind: "invalid", instant: null };
  if (timeZone === "UTC") return { kind: "exact", instant: new Date(wall) };
  if (Math.abs(wall) > LAST_INSTANT - DAY) return { kind: "invalid", instant: null };
  const offsets = /* @__PURE__ */ new Set([zoneOffset(timeZone, wall - DAY), zoneOffset(timeZone, wall + DAY)]);
  const instants = [...offsets].map((offset) => wall - offset).filter((instant2) => zoneOffset(timeZone, instant2) === wall - instant2).sort((a, b) => a - b);
  if (instants.length === 0) return { kind: "skipped", instant: null };
  if (instants.length === 1) return { kind: "exact", instant: new Date(instants[0]) };
  const second = keep?.getTime() === instants[1];
  return {
    kind: "repeated",
    instant: new Date(instants[second ? 1 : 0]),
    which: second ? "second" : "first"
  };
}

// src/recruit/interview-scheduler.tsx
import { Fragment, jsx as jsx2, jsxs } from "react/jsx-runtime";
var DEFAULT_LABELS = {
  scheduleTitle: "Schedule an interview",
  schedule: "Schedule interview",
  edit: "Edit interview",
  save: "Save changes",
  recordFeedback: "Record feedback",
  feedbackTitle: "Interview feedback",
  complete: "Complete interview",
  cancel: "Cancel interview",
  cancelTitle: "Cancel this interview?",
  cancelDescription: (candidate) => `Mark this appointment as cancelled on ${candidate}\u2019s application.`,
  confirmCancel: "Confirm cancellation",
  back: "Go back",
  saving: "Saving\u2026",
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
  failed: "Couldn\u2019t save the interview. Try again.",
  timeSkipped: (time, zone) => `${time} doesn\u2019t exist on that date in ${zone}: the clocks go forward over it. Choose another time.`,
  timeRepeated: (booked, which) => `That time happens twice on that date, as the clocks go back. This is the ${which}: ${booked}.`
};
function instant(value) {
  if (!value) return void 0;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? date : void 0;
}
function formatTime(date, locale, timeZone) {
  return new Intl.DateTimeFormat(locale, {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone,
    timeZoneName: "short"
  }).format(date);
}
var zoneName = (timeZone) => timeZone.replaceAll("_", " ");
function InterviewTimeFields({ id, booked, locale, entryZone, timeZone, timeZoneLabel, text }) {
  const [stamp] = useState2(() => booked ? zonedStamp(entryZone, booked) : "");
  const [day, setDay] = useState2(stamp.slice(0, 10));
  const [time, setTime] = useState2(stamp.slice(11, stamp.endsWith(":00.000Z") ? 16 : -1));
  const when = zonedInstant(entryZone, day, time, booked);
  const local = when.instant;
  return /* @__PURE__ */ jsxs(Stack, { gap: "sm", children: [
    /* @__PURE__ */ jsxs(FieldGrid, { columns: 2, children: [
      /* @__PURE__ */ jsxs(Field, { children: [
        /* @__PURE__ */ jsx2(FieldLabel, { htmlFor: id + "-date", children: text.date(zoneName(entryZone)) }),
        /* @__PURE__ */ jsx2(Input, { id: id + "-date", name: "date", type: "date", required: true, value: day, onChange: (event) => setDay(event.target.value) })
      ] }),
      /* @__PURE__ */ jsxs(Field, { children: [
        /* @__PURE__ */ jsx2(FieldLabel, { htmlFor: id + "-time", children: text.time(zoneName(entryZone)) }),
        /* @__PURE__ */ jsx2(
          Input,
          {
            id: id + "-time",
            name: "time",
            type: "time",
            step: time.length > 5 ? "any" : 60,
            required: true,
            value: time,
            onChange: (event) => setTime(event.target.value)
          }
        )
      ] })
    ] }),
    when.kind === "skipped" && /* @__PURE__ */ jsx2(Text2, { size: "sm", tone: "destructive", "aria-live": "polite", children: text.timeSkipped(time, zoneName(entryZone)) }),
    when.kind === "repeated" && /* @__PURE__ */ jsx2(Text2, { size: "sm", tone: "muted", "aria-live": "polite", children: text.timeRepeated(formatTime(when.instant, locale, entryZone), when.which) }),
    local && timeZone && timeZone !== entryZone && /* @__PURE__ */ jsxs(Text2, { size: "sm", tone: "muted", "aria-live": "polite", children: [
      timeZoneLabel,
      " \xB7 ",
      formatTime(local, locale, timeZone)
    ] })
  ] });
}
var STATUS_LABEL = { SCHEDULED: "scheduled", COMPLETED: "completed", CANCELLED: "cancelled" };
function InterviewScheduler({ candidate, candidateMedia, role, appointment, defaults, entryTimeZone, timeZone, timeZoneLabel = zoneName(timeZone ?? "UTC"), locale = "en-GB", labels, onSchedule, onUpdate }) {
  const text = { ...DEFAULT_LABELS, ...labels };
  const entryZone = entryTimeZone ?? "UTC";
  const id = useId();
  const heading = useRef(null);
  const [edit, setEdit] = useState2(null);
  const [error, setError] = useState2("");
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
  const { run, pendingArgs } = useLatestCall(async (form) => {
    if (busy.current) return;
    const data = new FormData(form);
    const value = (name) => String(data.get(name) ?? "").trim();
    busy.current = true;
    setError("");
    try {
      if (edit && !onUpdate) throw new Error(text.notEditable);
      if (edit?.mode === "feedback") {
        if (!value("feedback")) throw new Error(text.missingFeedback);
        await onUpdate(edit.original, { status: "COMPLETED", feedback: value("feedback") });
      } else if (edit?.mode === "cancel") {
        await onUpdate(edit.original, { status: "CANCELLED" });
      } else {
        const when = zonedInstant(entryZone, value("date"), value("time"), booked);
        if (when.kind === "skipped") throw new Error(text.timeSkipped(value("time"), zoneName(entryZone)));
        if (!value("label") || !when.instant) throw new Error(text.missingDetails);
        const next = {
          label: value("label"),
          scheduledAt: when.instant.toISOString(),
          interviewer: value("interviewer") || null,
          location: value("location") || null
        };
        if (original) await onUpdate(original, next);
        else await onSchedule(next);
      }
      finish();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : text.failed);
    } finally {
      busy.current = false;
    }
  });
  function begin(mode) {
    if (appointment) {
      setError("");
      setEdit({ mode, original: appointment });
    }
  }
  function submit(event) {
    event.preventDefault();
    if (!busy.current) run(event.currentTarget);
  }
  const date = instant(appointment?.scheduledAt);
  const title = viewing ? appointment.label : edit?.mode === "feedback" ? text.feedbackTitle : edit?.mode === "cancel" ? text.cancelTitle : edit ? text.edit : text.scheduleTitle;
  return /* @__PURE__ */ jsxs(ResourceCard, { "data-slot": "interview-scheduler", children: [
    candidateMedia && /* @__PURE__ */ jsx2(WorkflowCandidateHeader, { name: candidate, role, media: candidateMedia }),
    /* @__PURE__ */ jsx2(PanelSection, { border: candidateMedia ? "top" : "none", paddingX: "lg", paddingTop: "lg", paddingBottom: "lg", children: /* @__PURE__ */ jsxs(Stack, { direction: "horizontal", justify: "between", align: "start", wrap: true, gap: "sm", children: [
      /* @__PURE__ */ jsxs(Stack, { gap: "xs", children: [
        /* @__PURE__ */ jsx2(Heading, { level: 3, ref: heading, tabIndex: -1, children: title }),
        !candidateMedia && /* @__PURE__ */ jsxs(Text2, { size: "sm", tone: "muted", children: [
          candidate,
          " \xB7 ",
          role
        ] })
      ] }),
      appointment && /* @__PURE__ */ jsx2(Badge, { variant: "outline", children: text[STATUS_LABEL[appointment.status]] })
    ] }) }),
    viewing ? /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx2(PanelSection, { border: "top", paddingX: "lg", paddingTop: "lg", paddingBottom: "lg", children: /* @__PURE__ */ jsxs(Stack, { gap: "md", children: [
        date && (entryTimeZone === void 0 ? /* @__PURE__ */ jsxs(Stack, { gap: "xs", children: [
          timeZone && timeZone !== "UTC" && /* @__PURE__ */ jsx2(Text2, { size: "sm", tone: "muted", children: timeZoneLabel }),
          /* @__PURE__ */ jsx2(Text2, { weight: "semibold", children: /* @__PURE__ */ jsx2("time", { dateTime: appointment.scheduledAt, children: formatTime(date, locale, timeZone ?? "UTC") }) }),
          timeZone && timeZone !== "UTC" && /* @__PURE__ */ jsx2(Text2, { size: "sm", tone: "muted", children: formatTime(date, locale, "UTC") })
        ] }) : /* @__PURE__ */ jsxs(Stack, { gap: "xs", children: [
          /* @__PURE__ */ jsx2(Text2, { weight: "semibold", children: /* @__PURE__ */ jsx2("time", { dateTime: appointment.scheduledAt, children: formatTime(date, locale, entryZone) }) }),
          timeZone && timeZone !== entryZone && /* @__PURE__ */ jsxs(Text2, { size: "sm", tone: "muted", children: [
            timeZoneLabel,
            " \xB7 ",
            formatTime(date, locale, timeZone)
          ] })
        ] })),
        /* @__PURE__ */ jsxs(DefinitionList, { variant: "divided", children: [
          appointment.interviewer && /* @__PURE__ */ jsx2(DefinitionItem, { label: text.interviewer, children: appointment.interviewer }),
          appointment.location && /* @__PURE__ */ jsx2(DefinitionItem, { label: text.location, children: appointment.location }),
          appointment.feedback && /* @__PURE__ */ jsx2(DefinitionItem, { label: text.feedback, children: appointment.feedback })
        ] })
      ] }) }),
      onUpdate && appointment.status === "SCHEDULED" && /* @__PURE__ */ jsxs(ResourceCardFooter, { align: "start", wrap: true, children: [
        /* @__PURE__ */ jsx2(Button, { size: "sm", onClick: () => begin("feedback"), children: text.recordFeedback }),
        /* @__PURE__ */ jsx2(Button, { size: "sm", variant: "secondary", onClick: () => begin("details"), children: text.edit }),
        /* @__PURE__ */ jsx2(Button, { size: "sm", variant: "ghost", onClick: () => begin("cancel"), children: text.cancel })
      ] })
    ] }) : /* @__PURE__ */ jsx2("form", { onSubmit: submit, "aria-busy": !!pendingArgs, children: /* @__PURE__ */ jsxs("fieldset", { disabled: !!pendingArgs, className: "min-w-0", children: [
      /* @__PURE__ */ jsxs(PanelSection, { border: "top", paddingX: "lg", paddingTop: "lg", paddingBottom: "lg", children: [
        pickingTime ? /* @__PURE__ */ jsxs(Stack, { gap: "lg", children: [
          /* @__PURE__ */ jsxs(Field, { children: [
            /* @__PURE__ */ jsx2(FieldLabel, { htmlFor: id + "-label", children: text.name }),
            /* @__PURE__ */ jsx2(Input, { id: id + "-label", name: "label", required: true, defaultValue: details?.label, autoFocus: !!edit })
          ] }),
          /* @__PURE__ */ jsx2(
            InterviewTimeFields,
            {
              id,
              booked,
              locale,
              entryZone,
              timeZone,
              timeZoneLabel,
              text
            }
          ),
          /* @__PURE__ */ jsxs(FieldGrid, { columns: 2, children: [
            /* @__PURE__ */ jsxs(Field, { children: [
              /* @__PURE__ */ jsx2(FieldLabel, { htmlFor: id + "-who", children: text.interviewer }),
              /* @__PURE__ */ jsx2(Input, { id: id + "-who", name: "interviewer", defaultValue: details?.interviewer ?? "" })
            ] }),
            /* @__PURE__ */ jsxs(Field, { children: [
              /* @__PURE__ */ jsx2(FieldLabel, { htmlFor: id + "-where", children: text.locationField }),
              /* @__PURE__ */ jsx2(Input, { id: id + "-where", name: "location", defaultValue: details?.location ?? "" })
            ] })
          ] })
        ] }) : edit?.mode === "feedback" ? /* @__PURE__ */ jsxs(Field, { children: [
          /* @__PURE__ */ jsx2(FieldLabel, { htmlFor: id + "-feedback", children: text.feedbackFrom(original?.interviewer ?? null) }),
          /* @__PURE__ */ jsx2(Textarea, { id: id + "-feedback", name: "feedback", required: true, autoFocus: true, defaultValue: original?.feedback ?? "" })
        ] }) : /* @__PURE__ */ jsx2(Text2, { children: text.cancelDescription(candidate) }),
        error && /* @__PURE__ */ jsx2(Alert, { variant: "destructive", marginTop: "md", children: error })
      ] }),
      /* @__PURE__ */ jsx2(PanelSection, { border: "top", paddingX: "lg", paddingTop: "md", paddingBottom: "md", children: /* @__PURE__ */ jsxs(Stack, { direction: "horizontal", justify: "end", wrap: true, gap: "sm", children: [
        edit && /* @__PURE__ */ jsx2(Button, { type: "button", size: "sm", variant: "secondary", autoFocus: edit.mode === "cancel", onClick: finish, children: text.back }),
        /* @__PURE__ */ jsx2(Button, { type: "submit", size: "sm", disabled: !!pendingArgs, children: pendingArgs ? text.saving : !edit ? text.schedule : edit.mode === "feedback" ? text.complete : edit.mode === "cancel" ? text.confirmCancel : text.save })
      ] }) })
    ] }) }, edit?.mode ?? "create")
  ] });
}

// src/recruit/placement-summary-blocks.tsx
import { Alert as Alert2 } from "@epicbagel/saas-kit/primitives/alert";
import { Badge as Badge2 } from "@epicbagel/saas-kit/primitives/badge";
import { Button as Button2 } from "@epicbagel/saas-kit/primitives/button";
import { DefinitionItem as DefinitionItem2, DefinitionList as DefinitionList2 } from "@epicbagel/saas-kit/primitives/definition-list";
import { Heading as Heading2 } from "@epicbagel/saas-kit/primitives/heading";
import { PersonAvatar as PersonAvatar2 } from "@epicbagel/saas-kit/primitives/person-avatar";
import { PanelSection as PanelSection2 } from "@epicbagel/saas-kit/primitives/panel-section";
import { ResourceCard as ResourceCard2, ResourceCardFooter as ResourceCardFooter2 } from "@epicbagel/saas-kit/primitives/resource-card";
import { Stack as Stack2 } from "@epicbagel/saas-kit/primitives/stack";
import { Text as Text3 } from "@epicbagel/saas-kit/primitives/text";
import { jsx as jsx3, jsxs as jsxs2 } from "react/jsx-runtime";
function JobStatusBlock({ title, client, statusLabel, contact, contactPhotoUrl, onClose }) {
  const { run, pendingArgs, failure } = useLatestCall(onClose);
  return /* @__PURE__ */ jsxs2(ResourceCard2, { children: [
    /* @__PURE__ */ jsx3(PanelSection2, { paddingX: "lg", paddingTop: "lg", paddingBottom: "lg", children: /* @__PURE__ */ jsxs2(Stack2, { direction: "horizontal", align: "start", justify: "between", wrap: true, gap: "sm", children: [
      /* @__PURE__ */ jsxs2(Stack2, { gap: "xs", children: [
        /* @__PURE__ */ jsx3(Text3, { size: "sm", tone: "muted", children: client }),
        /* @__PURE__ */ jsx3(Heading2, { level: 3, children: title })
      ] }),
      /* @__PURE__ */ jsx3(Badge2, { variant: "outline", children: statusLabel })
    ] }) }),
    contact && /* @__PURE__ */ jsx3(PanelSection2, { border: "top", paddingX: "lg", children: /* @__PURE__ */ jsx3(DefinitionList2, { children: /* @__PURE__ */ jsx3(DefinitionItem2, { label: "Hiring contact", children: contactPhotoUrl ? /* @__PURE__ */ jsxs2(Stack2, { direction: "horizontal", align: "center", gap: "sm", children: [
      /* @__PURE__ */ jsx3(PersonAvatar2, { name: contact, photoUrl: contactPhotoUrl, size: 28, decorative: true }),
      contact
    ] }) : contact }) }) }),
    failure && /* @__PURE__ */ jsx3(Alert2, { variant: "destructive", children: "Couldn\u2019t close the job. Try again." }),
    onClose && /* @__PURE__ */ jsx3(ResourceCardFooter2, { children: /* @__PURE__ */ jsx3(Button2, { size: "sm", disabled: !!pendingArgs, onClick: () => run(), children: pendingArgs ? "Closing\u2026" : "Close job" }) })
  ] });
}
function PlacementTermsBlock({ candidate, candidateMedia, role, salary, fee, startDate }) {
  return /* @__PURE__ */ jsxs2(ResourceCard2, { children: [
    candidateMedia ? /* @__PURE__ */ jsx3(WorkflowCandidateHeader, { name: candidate, role, media: candidateMedia, eyebrow: "Offer terms" }) : /* @__PURE__ */ jsx3(PanelSection2, { paddingX: "lg", paddingTop: "lg", paddingBottom: "lg", children: /* @__PURE__ */ jsxs2(Stack2, { gap: "xs", children: [
      /* @__PURE__ */ jsx3(Heading2, { level: 3, children: "Offer terms" }),
      /* @__PURE__ */ jsxs2(Text3, { size: "sm", tone: "muted", children: [
        candidate,
        " \xB7 ",
        role
      ] })
    ] }) }),
    /* @__PURE__ */ jsx3(PanelSection2, { border: "top", paddingX: "lg", children: /* @__PURE__ */ jsxs2(DefinitionList2, { variant: "divided", children: [
      /* @__PURE__ */ jsx3(DefinitionItem2, { label: "Annual salary", children: salary }),
      fee && /* @__PURE__ */ jsx3(DefinitionItem2, { label: "Agency fee", children: fee }),
      startDate && /* @__PURE__ */ jsx3(DefinitionItem2, { label: "Start date", children: startDate })
    ] }) })
  ] });
}

// src/recruit/application-pipeline-block.tsx
import { ResourceCard as ResourceCard3 } from "@epicbagel/saas-kit/primitives/resource-card";
import { jsx as jsx4, jsxs as jsxs3 } from "react/jsx-runtime";
function ApplicationPipelineBlock({
  profile,
  ...list
}) {
  if (!profile) return /* @__PURE__ */ jsx4(CandidatePipelineList, { ...list });
  return /* @__PURE__ */ jsxs3(ResourceCard3, { className: "@container/application", children: [
    /* @__PURE__ */ jsx4(WorkflowCandidateHeader, { name: profile.name, media: profile }),
    /* @__PURE__ */ jsx4(CandidatePipelineList, { ...list })
  ] });
}
export {
  ApplicationPipelineBlock,
  InterviewScheduler,
  JobStatusBlock,
  PlacementTermsBlock
};
