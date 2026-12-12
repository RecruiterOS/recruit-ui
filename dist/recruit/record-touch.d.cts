import { ElementType } from 'react';

/**
 * How a recruiter and a person were in touch: a call, an email, a message on
 * one of three networks, or a meeting.
 */
type RecordTouchChannel = "call" | "email" | "linkedin" | "meeting" | "text" | "whatsapp";
/** Which way it went: `in` from the person to the recruiter, `out` from the recruiter to them. */
type RecordTouchDirection = "in" | "out";
/** Every channel, in the order a form offers them. */
declare const recordTouchChannels: readonly RecordTouchChannel[];
/** The default word for each channel, as a title and a form's options say it. */
declare const recordTouchChannelLabels: Readonly<Record<RecordTouchChannel, string>>;
/** Host-owned wording for a touch's title. */
interface RecordTouchLabels {
    /** The word for each channel. */
    channels: Record<RecordTouchChannel, string>;
    /** The word for a channel that is none of the six. */
    message: string;
    /** Between the channel and the person on one the recruiter sent: "Email to Alex Sample". */
    to: string;
    /** The same on one the person sent: "Email from Alex Sample". */
    from: string;
    /** The same on a meeting, which has no direction: "Meeting with Alex Sample". */
    with: string;
    /** Stands for the person where the touch names nobody, as on their own timeline: "Call to them". */
    them: string;
}
type RecordTouchLabelOverrides = Partial<Omit<RecordTouchLabels, "channels">> & {
    channels?: Partial<Record<RecordTouchChannel, string>>;
};
/** What a touch's title is made from. A `RecordTouchItem` is one. */
interface RecordTouchSummary {
    /** How it happened. An unknown channel is shown as a plain message. */
    channel: RecordTouchChannel | (string & {});
    direction: RecordTouchDirection;
    /** Who it was with, by name. Left out, the title says "them" (a person's own timeline). */
    with?: string;
}
/**
 * A touch in a line: its channel, which way it went and who it was with,
 * such as "Call to Alex Sample", "Email from Alex Sample" or "Meeting with
 * Alex Sample"; with nobody named, "Call to them". A meeting says "with"
 * whichever way it is recorded, and a channel that is none of the six reads
 * as a plain "Message". For a row drawn outside `RecordTouchTimeline`, such
 * as a board card's last activity.
 */
declare function recordTouchTitle(touch: RecordTouchSummary, labels?: RecordTouchLabelOverrides): string;
/**
 * The glyph for a channel, as a lucide icon: a phone for a call, an envelope
 * for an email, a calendar for a meeting and a speech bubble for a message,
 * which is also what an unknown channel gets.
 */
declare function recordTouchIcon(channel: RecordTouchChannel | (string & {})): ElementType;

export { type RecordTouchChannel, type RecordTouchDirection, type RecordTouchLabelOverrides, type RecordTouchLabels, type RecordTouchSummary, recordTouchChannelLabels, recordTouchChannels, recordTouchIcon, recordTouchTitle };
