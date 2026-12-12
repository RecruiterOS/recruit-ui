"use strict";Object.defineProperty(exports, "__esModule", {value: true}); function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } } function _optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }// src/recruit/record-touch.ts
var _lucidereact = require('lucide-react');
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
  const channel = known(touch.channel) ? _nullishCoalesce(_optionalChain([labels, 'optionalAccess', _ => _.channels, 'optionalAccess', _2 => _2[touch.channel]]), () => ( recordTouchChannelLabels[touch.channel])) : text.message;
  const link = touch.channel === "meeting" ? text.with : touch.direction === "in" ? text.from : text.to;
  const who = _optionalChain([touch, 'access', _3 => _3.with, 'optionalAccess', _4 => _4.trim, 'call', _5 => _5()]) ? touch.with : text.them;
  return `${channel} ${link} ${who}`;
}
var ICONS = {
  call: _lucidereact.Phone,
  email: _lucidereact.Mail,
  linkedin: _lucidereact.MessageSquare,
  meeting: _lucidereact.CalendarDays,
  text: _lucidereact.MessageSquare,
  whatsapp: _lucidereact.MessageSquare
};
function recordTouchIcon(channel) {
  return known(channel) ? ICONS[channel] : _lucidereact.MessageSquare;
}






exports.recordTouchChannels = recordTouchChannels; exports.recordTouchChannelLabels = recordTouchChannelLabels; exports.recordTouchTitle = recordTouchTitle; exports.recordTouchIcon = recordTouchIcon;
