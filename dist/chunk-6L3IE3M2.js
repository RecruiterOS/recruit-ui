import {
  recordTouchChannelLabels,
  recordTouchChannels
} from "./chunk-C4LVNQ6N.js";
import {
  COARSE_POINTER_TOUCH_TARGET
} from "./chunk-YKEE5RQG.js";

// src/recruit/record-activity-fields.tsx
import { Field, FieldLabel } from "@epicbagel/saas-kit/primitives/field";
import { Input } from "@epicbagel/saas-kit/primitives/input";
import { NativeSelect } from "@epicbagel/saas-kit/primitives/native-select";
import { Stack } from "@epicbagel/saas-kit/primitives/stack";
import { Textarea } from "@epicbagel/saas-kit/primitives/textarea";
import { jsx, jsxs } from "react/jsx-runtime";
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
  channels = recordTouchChannels,
  before,
  idPrefix = "record-activity",
  max,
  maxBodyLength = 8e3,
  disabled = false,
  labels,
  ...props
}) {
  const text = { ...LABELS, ...labels };
  const channelWord = (channel) => labels?.channels?.[channel] ?? recordTouchChannelLabels[channel];
  const offered = channels.includes(value.channel) ? channels : [...channels, value.channel];
  const id = (field) => `${idPrefix}-${field}`;
  return /* @__PURE__ */ jsxs(Stack, { "data-slot": "record-activity-fields", "data-channel": value.channel, gap: "md", minWidth: "zero", ...props, children: [
    before,
    /* @__PURE__ */ jsxs(Field, { children: [
      /* @__PURE__ */ jsx(FieldLabel, { htmlFor: id("channel"), children: text.channel }),
      /* @__PURE__ */ jsx(
        NativeSelect,
        {
          id: id("channel"),
          value: value.channel,
          disabled,
          className: COARSE_POINTER_TOUCH_TARGET,
          onChange: (event) => onChange({ ...value, channel: event.target.value }),
          options: offered.map((channel) => ({ value: channel, label: channelWord(channel) }))
        }
      )
    ] }),
    value.channel === "meeting" ? null : /* @__PURE__ */ jsxs(Field, { children: [
      /* @__PURE__ */ jsx(FieldLabel, { htmlFor: id("direction"), children: text.direction }),
      /* @__PURE__ */ jsx(
        NativeSelect,
        {
          id: id("direction"),
          value: value.direction,
          disabled,
          className: COARSE_POINTER_TOUCH_TARGET,
          onChange: (event) => onChange({ ...value, direction: event.target.value }),
          options: [
            { value: "out", label: text.out },
            { value: "in", label: text.in }
          ]
        }
      )
    ] }),
    /* @__PURE__ */ jsxs(Field, { children: [
      /* @__PURE__ */ jsx(FieldLabel, { htmlFor: id("at"), children: text.occurredAt }),
      /* @__PURE__ */ jsx(
        Input,
        {
          id: id("at"),
          type: "datetime-local",
          max,
          value: value.occurredAt,
          disabled,
          className: COARSE_POINTER_TOUCH_TARGET,
          onChange: (event) => onChange({ ...value, occurredAt: event.target.value })
        }
      )
    ] }),
    /* @__PURE__ */ jsxs(Field, { children: [
      /* @__PURE__ */ jsx(FieldLabel, { htmlFor: id("body"), children: text.body }),
      /* @__PURE__ */ jsx(
        Textarea,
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

export {
  emptyRecordActivity,
  RecordActivityFields
};
