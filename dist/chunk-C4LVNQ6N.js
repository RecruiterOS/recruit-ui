// src/recruit/record-touch.ts
import { CalendarDays, Mail, MessageSquare, Phone } from "lucide-react";
var recordTouchChannels = [
  "call",
  "email",
  "linkedin",
  "meeting",
  "text",
  "whatsapp"
];
var recordTouchChannelLabels = {
  call: "Call",
  email: "Email",
  linkedin: "LinkedIn message",
  meeting: "Meeting",
  text: "Text message",
  whatsapp: "WhatsApp message"
};
var DEFAULT_LABELS = {
  message: "Message",
  to: "to",
  from: "from",
  with: "with",
  them: "them"
};
function known(channel) {
  return Object.prototype.hasOwnProperty.call(recordTouchChannelLabels, channel);
}
function recordTouchTitle(touch, labels) {
  const text = { ...DEFAULT_LABELS, ...labels };
  const channel = known(touch.channel) ? labels?.channels?.[touch.channel] ?? recordTouchChannelLabels[touch.channel] : text.message;
  const link = touch.channel === "meeting" ? text.with : touch.direction === "in" ? text.from : text.to;
  const who = touch.with?.trim() ? touch.with : text.them;
  return `${channel} ${link} ${who}`;
}
var ICONS = {
  call: Phone,
  email: Mail,
  linkedin: MessageSquare,
  meeting: CalendarDays,
  text: MessageSquare,
  whatsapp: MessageSquare
};
function recordTouchIcon(channel) {
  return known(channel) ? ICONS[channel] : MessageSquare;
}

export {
  recordTouchChannels,
  recordTouchChannelLabels,
  recordTouchTitle,
  recordTouchIcon
};
