"use strict";Object.defineProperty(exports, "__esModule", {value: true}); function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } } function _optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }


var _chunkJHU6ESXAcjs = require('./chunk-JHU6ESXA.cjs');


var _chunkD5BXTRVNcjs = require('./chunk-D5BXTRVN.cjs');

// src/recruit/record-activity-fields.tsx
var _field = require('@epicbagel/saas-kit/primitives/field');
var _input = require('@epicbagel/saas-kit/primitives/input');
var _nativeselect = require('@epicbagel/saas-kit/primitives/native-select');
var _stack = require('@epicbagel/saas-kit/primitives/stack');
var _textarea = require('@epicbagel/saas-kit/primitives/textarea');
var _jsxruntime = require('react/jsx-runtime');
var LABELS = {
  channel: "What",
  direction: "Direction",
  occurredAt: "When",
  body: "What was said",
  out: "From you to them",
  in: "From them to you"
};
function emptyRecordActivity(now = /* @__PURE__ */ new Date()) {
  const two = (part) => String(part).padStart(2, "0");
  const year = String(now.getFullYear()).padStart(4, "0");
  return {
    channel: "call",
    direction: "out",
    occurredAt: `${year}-${two(now.getMonth() + 1)}-${two(now.getDate())}T${two(now.getHours())}:${two(now.getMinutes())}`,
    body: ""
  };
}
function RecordActivityFields({
  value,
  onChange,
  channels = _chunkJHU6ESXAcjs.recordTouchChannels,
  before,
  idPrefix = "record-activity",
  max,
  maxBodyLength = 8e3,
  disabled = false,
  labels,
  ...props
}) {
  const text = { ...LABELS, ...labels };
  const channelWord = (channel) => _nullishCoalesce(_optionalChain([labels, 'optionalAccess', _ => _.channels, 'optionalAccess', _2 => _2[channel]]), () => ( _chunkJHU6ESXAcjs.recordTouchChannelLabels[channel]));
  const offered = channels.includes(value.channel) ? channels : [...channels, value.channel];
  const id = (field) => `${idPrefix}-${field}`;
  return /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { "data-slot": "record-activity-fields", "data-channel": value.channel, gap: "md", minWidth: "zero", ...props, children: [
    before,
    /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _field.Field, { children: [
      /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _field.FieldLabel, { htmlFor: id("channel"), children: text.channel }),
      /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
        _nativeselect.NativeSelect,
        {
          id: id("channel"),
          value: value.channel,
          disabled,
          className: _chunkD5BXTRVNcjs.COARSE_POINTER_TOUCH_TARGET,
          onChange: (event) => onChange({ ...value, channel: event.target.value }),
          options: offered.map((channel) => ({ value: channel, label: channelWord(channel) }))
        }
      )
    ] }),
    value.channel === "meeting" ? null : /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _field.Field, { children: [
      /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _field.FieldLabel, { htmlFor: id("direction"), children: text.direction }),
      /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
        _nativeselect.NativeSelect,
        {
          id: id("direction"),
          value: value.direction,
          disabled,
          className: _chunkD5BXTRVNcjs.COARSE_POINTER_TOUCH_TARGET,
          onChange: (event) => onChange({ ...value, direction: event.target.value }),
          options: [
            { value: "out", label: text.out },
            { value: "in", label: text.in }
          ]
        }
      )
    ] }),
    /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _field.Field, { children: [
      /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _field.FieldLabel, { htmlFor: id("at"), children: text.occurredAt }),
      /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
        _input.Input,
        {
          id: id("at"),
          type: "datetime-local",
          max,
          value: value.occurredAt,
          disabled,
          className: _chunkD5BXTRVNcjs.COARSE_POINTER_TOUCH_TARGET,
          onChange: (event) => onChange({ ...value, occurredAt: event.target.value })
        }
      )
    ] }),
    /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _field.Field, { children: [
      /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _field.FieldLabel, { htmlFor: id("body"), children: text.body }),
      /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
        _textarea.Textarea,
        {
          id: id("body"),
          rows: 4,
          maxLength: maxBodyLength,
          value: value.body,
          disabled,
          onChange: (event) => onChange({ ...value, body: event.target.value })
        }
      )
    ] })
  ] });
}




exports.emptyRecordActivity = emptyRecordActivity; exports.RecordActivityFields = RecordActivityFields;
