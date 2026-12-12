"use client";

import { Field, FieldLabel } from "@epicbagel/saas-kit/primitives/field";
import { Input } from "@epicbagel/saas-kit/primitives/input";
import { NativeSelect } from "@epicbagel/saas-kit/primitives/native-select";
import { Stack } from "@epicbagel/saas-kit/primitives/stack";
import { Textarea } from "@epicbagel/saas-kit/primitives/textarea";
import type { HTMLAttributes, ReactNode } from "react";

import {
  recordTouchChannelLabels,
  recordTouchChannels,
  type RecordTouchChannel,
  type RecordTouchDirection,
} from "./record-touch";
import { COARSE_POINTER_TOUCH_TARGET } from "./touch-targets";

export * from "./record-touch";

/** What a "log activity" form holds: one message, call or meeting to record. */
export interface RecordActivityValue {
  channel: RecordTouchChannel;
  /** Kept as it is while the channel is a meeting, which has no direction that matters. */
  direction: RecordTouchDirection;
  /** As a `datetime-local` input gives it: "2026-12-12T09:30". */
  occurredAt: string;
  body: string;
}

/** Host-owned wording for the fields. */
export interface RecordActivityFieldsLabels {
  /** Over the channel: what happened. */
  channel: ReactNode;
  /** Over the direction: which way it went. */
  direction: ReactNode;
  /** Over the date and time. */
  occurredAt: ReactNode;
  /** Over what was said. */
  body: ReactNode;
  /** The direction of something the recruiter sent. */
  out: string;
  /** The direction of something the person sent. */
  in: string;
  /** The word for each channel. Defaults to `recordTouchChannelLabels`. */
  channels: Record<RecordTouchChannel, string>;
}

export type RecordActivityFieldsLabelOverrides = Partial<Omit<RecordActivityFieldsLabels, "channels">> & {
  channels?: Partial<Record<RecordTouchChannel, string>>;
};

const LABELS: Omit<RecordActivityFieldsLabels, "channels"> = {
  channel: "What",
  direction: "Direction",
  occurredAt: "When",
  body: "What was said",
  out: "From you to them",
  in: "From them to you",
};

export interface RecordActivityFieldsProps extends Omit<HTMLAttributes<HTMLElement>, "onChange" | "children"> {
  /** What the fields show. The host holds it. */
  value: RecordActivityValue;
  /** Called with the whole value whenever a field changes. */
  onChange: (value: RecordActivityValue) => void;
  /**
   * The channels offered, in order. All six by default. A value whose
   * channel isn't among them is still offered, last, so the field never
   * shows a channel other than the value's.
   */
  channels?: readonly RecordTouchChannel[];
  /** A field of the host's own shown first, such as a search for the person. */
  before?: ReactNode;
  /** Prefix for the fields' ids, so two forms can share a page. Defaults to "record-activity". */
  idPrefix?: string;
  /**
   * The latest time that can be chosen, as a `datetime-local` string. Left
   * out, there is no limit: the host passes "now" to keep it in the past.
   */
  max?: string;
  /** The most characters the body takes. Defaults to 8000. */
  maxBodyLength?: number;
  /** Disables every field here. The host's `before` is its own to disable. */
  disabled?: boolean;
  labels?: RecordActivityFieldsLabelOverrides;
}

/**
 * A call, sent by the recruiter, at the current minute on the reader's own
 * clock, with nothing said yet: what a "log activity" form opens on. Pass
 * `now` to start from another time.
 */
export function emptyRecordActivity(now: Date = new Date()): RecordActivityValue {
  const two = (part: number) => String(part).padStart(2, "0");
  const year = String(now.getFullYear()).padStart(4, "0");
  return {
    channel: "call",
    direction: "out",
    occurredAt: `${year}-${two(now.getMonth() + 1)}-${two(now.getDate())}T${two(now.getHours())}:${two(now.getMinutes())}`,
    body: "",
  };
}

/**
 * The fields of a "log activity" form: what happened (the channel), which
 * way it went, when, and what was said. Controlled: the host holds the
 * `value`, wraps the fields in its own form or dialog with its own buttons,
 * and does the save. Each field is a labelled kit control: a native select
 * for the channel and the direction, a `datetime-local` input and a
 * textarea.
 *
 * A meeting has no direction that matters, so while the channel is a
 * meeting the direction field isn't drawn; the value's `direction` is kept
 * as it was, and shows again when the channel changes back.
 *
 * The ids are stable: `${idPrefix}-channel`, `-direction`, `-at` and
 * `-body`. Every control is at least 44px tall on a coarse pointer (a
 * touchscreen). The root is marked `data-slot="record-activity-fields"`,
 * with the channel in `data-channel`.
 */
export function RecordActivityFields({
  value,
  onChange,
  channels = recordTouchChannels,
  before,
  idPrefix = "record-activity",
  max,
  maxBodyLength = 8000,
  disabled = false,
  labels,
  ...props
}: RecordActivityFieldsProps) {
  const text = { ...LABELS, ...labels };
  const channelWord = (channel: RecordTouchChannel) =>
    labels?.channels?.[channel] ?? recordTouchChannelLabels[channel];
  const offered = channels.includes(value.channel) ? channels : [...channels, value.channel];
  const id = (field: string) => `${idPrefix}-${field}`;

  return (
    <Stack data-slot="record-activity-fields" data-channel={value.channel} gap="md" minWidth="zero" {...props}>
      {before}
      <Field>
        <FieldLabel htmlFor={id("channel")}>{text.channel}</FieldLabel>
        <NativeSelect
          id={id("channel")}
          value={value.channel}
          disabled={disabled}
          className={COARSE_POINTER_TOUCH_TARGET}
          onChange={(event) => onChange({ ...value, channel: event.target.value as RecordTouchChannel })}
          options={offered.map((channel) => ({ value: channel, label: channelWord(channel) }))}
        />
      </Field>
      {value.channel === "meeting" ? null : (
        <Field>
          <FieldLabel htmlFor={id("direction")}>{text.direction}</FieldLabel>
          <NativeSelect
            id={id("direction")}
            value={value.direction}
            disabled={disabled}
            className={COARSE_POINTER_TOUCH_TARGET}
            onChange={(event) => onChange({ ...value, direction: event.target.value as RecordTouchDirection })}
            options={[
              { value: "out", label: text.out },
              { value: "in", label: text.in },
            ]}
          />
        </Field>
      )}
      <Field>
        <FieldLabel htmlFor={id("at")}>{text.occurredAt}</FieldLabel>
        <Input
          id={id("at")}
          type="datetime-local"
          max={max}
          value={value.occurredAt}
          disabled={disabled}
          className={COARSE_POINTER_TOUCH_TARGET}
          onChange={(event) => onChange({ ...value, occurredAt: event.target.value })}
        />
      </Field>
      <Field>
        <FieldLabel htmlFor={id("body")}>{text.body}</FieldLabel>
        <Textarea
          id={id("body")}
          rows={4}
          maxLength={maxBodyLength}
          value={value.body}
          disabled={disabled}
          onChange={(event) => onChange({ ...value, body: event.target.value })}
        />
      </Field>
    </Stack>
  );
}
