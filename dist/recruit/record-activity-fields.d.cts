import * as react from 'react';
import { HTMLAttributes, ReactNode } from 'react';
import { RecordTouchChannel, RecordTouchDirection } from './record-touch.cjs';
export { RecordTouchLabelOverrides, RecordTouchLabels, RecordTouchSummary, recordTouchChannelLabels, recordTouchChannels, recordTouchIcon, recordTouchTitle } from './record-touch.cjs';

/** What a "log activity" form holds: one message, call or meeting to record. */
interface RecordActivityValue {
    channel: RecordTouchChannel;
    /** Kept as it is while the channel is a meeting, which has no direction that matters. */
    direction: RecordTouchDirection;
    /** As a `datetime-local` input gives it: "2026-12-12T09:30". */
    occurredAt: string;
    body: string;
}
/** Host-owned wording for the fields. */
interface RecordActivityFieldsLabels {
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
type RecordActivityFieldsLabelOverrides = Partial<Omit<RecordActivityFieldsLabels, "channels">> & {
    channels?: Partial<Record<RecordTouchChannel, string>>;
};
interface RecordActivityFieldsProps extends Omit<HTMLAttributes<HTMLElement>, "onChange" | "children"> {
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
declare function emptyRecordActivity(now?: Date): RecordActivityValue;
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
declare function RecordActivityFields({ value, onChange, channels, before, idPrefix, max, maxBodyLength, disabled, labels, ...props }: RecordActivityFieldsProps): react.JSX.Element;

export { RecordActivityFields, type RecordActivityFieldsLabelOverrides, type RecordActivityFieldsLabels, type RecordActivityFieldsProps, type RecordActivityValue, RecordTouchChannel, RecordTouchDirection, emptyRecordActivity };
