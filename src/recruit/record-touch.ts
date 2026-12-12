import { CalendarDays, Mail, MessageSquare, Phone } from "lucide-react";
import type { ElementType } from "react";

/**
 * How a recruiter and a person were in touch: a call, an email, a message on
 * one of three networks, or a meeting.
 */
export type RecordTouchChannel = "call" | "email" | "linkedin" | "meeting" | "text" | "whatsapp";

/** Which way it went: `in` from the person to the recruiter, `out` from the recruiter to them. */
export type RecordTouchDirection = "in" | "out";

/** Every channel, in the order a form offers them. */
export const recordTouchChannels: readonly RecordTouchChannel[] = [
  "call",
  "email",
  "linkedin",
  "meeting",
  "text",
  "whatsapp",
];

/** The default word for each channel, as a title and a form's options say it. */
export const recordTouchChannelLabels: Readonly<Record<RecordTouchChannel, string>> = {
  call: "Call",
  email: "Email",
  linkedin: "LinkedIn message",
  meeting: "Meeting",
  text: "Text message",
  whatsapp: "WhatsApp message",
};

/** Host-owned wording for a touch's title. */
export interface RecordTouchLabels {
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

export type RecordTouchLabelOverrides = Partial<Omit<RecordTouchLabels, "channels">> & {
  channels?: Partial<Record<RecordTouchChannel, string>>;
};

const DEFAULT_LABELS: Omit<RecordTouchLabels, "channels"> = {
  message: "Message",
  to: "to",
  from: "from",
  with: "with",
  them: "them",
};

/** What a touch's title is made from. A `RecordTouchItem` is one. */
export interface RecordTouchSummary {
  /** How it happened. An unknown channel is shown as a plain message. */
  channel: RecordTouchChannel | (string & {});
  direction: RecordTouchDirection;
  /** Who it was with, by name. Left out, the title says "them" (a person's own timeline). */
  with?: string;
}

function known(channel: string): channel is RecordTouchChannel {
  return Object.prototype.hasOwnProperty.call(recordTouchChannelLabels, channel);
}

/**
 * A touch in a line: its channel, which way it went and who it was with,
 * such as "Call to Alex Sample", "Email from Alex Sample" or "Meeting with
 * Alex Sample"; with nobody named, "Call to them". A meeting says "with"
 * whichever way it is recorded, and a channel that is none of the six reads
 * as a plain "Message". For a row drawn outside `RecordTouchTimeline`, such
 * as a board card's last activity.
 */
export function recordTouchTitle(touch: RecordTouchSummary, labels?: RecordTouchLabelOverrides): string {
  const text = { ...DEFAULT_LABELS, ...labels };
  const channel = known(touch.channel)
    ? labels?.channels?.[touch.channel] ?? recordTouchChannelLabels[touch.channel]
    : text.message;
  const link = touch.channel === "meeting" ? text.with : touch.direction === "in" ? text.from : text.to;
  const who = touch.with?.trim() ? touch.with : text.them;
  return `${channel} ${link} ${who}`;
}

const ICONS: Record<RecordTouchChannel, ElementType> = {
  call: Phone,
  email: Mail,
  linkedin: MessageSquare,
  meeting: CalendarDays,
  text: MessageSquare,
  whatsapp: MessageSquare,
};

/**
 * The glyph for a channel, as a lucide icon: a phone for a call, an envelope
 * for an email, a calendar for a meeting and a speech bubble for a message,
 * which is also what an unknown channel gets.
 */
export function recordTouchIcon(channel: RecordTouchChannel | (string & {})): ElementType {
  return known(channel) ? ICONS[channel] : MessageSquare;
}
